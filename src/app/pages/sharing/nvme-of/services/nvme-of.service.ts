// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { Injectable, inject } from '@angular/core';
import {
  combineLatest,
  from, mergeMap, Observable, of, switchMap, toArray,
} from 'rxjs';
import { catchError, map, shareReplay, take } from 'rxjs/operators';
import { NvmeOfTransportType } from 'app/enums/nvme-of.enum';
import { RdmaProtocolName } from 'app/enums/service-name.enum';
import { NvmeOfHost, NvmeOfPort, NvmeOfSubsystem } from 'app/interfaces/nvme-of.interface';
import { ApiService } from 'app/modules/websocket/api.service';

@Injectable({
  providedIn: 'root',
})
export class NvmeOfService {
  private api = inject(ApiService);

  private maxConcurrentRequests = 15;

  private rdmaCapable$: Observable<boolean> | null = null;

  getSupportedTransports(): Observable<NvmeOfTransportType[]> {
    return combineLatest([
      this.api.call('fc.capable').pipe(catchError(() => of(false))),
      this.isRdmaCapable(),
    ])
      .pipe(
        switchMap(([hasFibreChannel, isRdmaCapable]) => {
          const transports = [NvmeOfTransportType.Tcp];
          if (isRdmaCapable) {
            transports.push(NvmeOfTransportType.Rdma);
          }
          if (!hasFibreChannel) {
            return of(transports);
          }

          // Hardware capability alone does not mean the NVMe target has a usable FC address.
          return this.api.call('nvmet.port.transport_address_choices', [NvmeOfTransportType.FibreChannel]).pipe(
            map((addresses) => Object.keys(addresses).length > 0
              ? [NvmeOfTransportType.Tcp, NvmeOfTransportType.FibreChannel, ...transports.slice(1)]
              : transports),
            catchError(() => of(transports)),
          );
        }),
        take(1),
      );
  }

  isRdmaCapable(): Observable<boolean> {
    if (!this.rdmaCapable$) {
      this.rdmaCapable$ = this.api.call('rdma.capable_protocols').pipe(
        map((protocols) => protocols.includes(RdmaProtocolName.Nvmet)),
        catchError(() => {
          // If the API call fails, assume RDMA is not capable
          return of(false);
        }),
        shareReplay({ refCount: true, bufferSize: 1 }),
      );
    }

    return this.rdmaCapable$;
  }

  associatePorts(subsystem: { id: number }, ports: NvmeOfPort[]): Observable<unknown> {
    if (ports.length === 0) {
      return of(undefined);
    }

    return from(ports).pipe(
      mergeMap((port) => {
        return this.api.call('nvmet.port_subsys.create', [{ port_id: port.id, subsys_id: subsystem.id }]);
      }, this.maxConcurrentRequests),
      toArray(),
    );
  }

  removePortAssociation(subsystem: { id: number }, port: NvmeOfPort): Observable<unknown> {
    return this.api.call('nvmet.port_subsys.query', [[['subsys_id', '=', subsystem.id], ['port_id', '=', port.id]]]).pipe(
      switchMap((connection) => {
        if (connection.length === 0) {
          return of(undefined);
        }

        return this.api.call('nvmet.port_subsys.delete', [connection[0].id]);
      }),
    );
  }

  associateHosts(subsystem: { id: number }, hosts: NvmeOfHost[]): Observable<unknown> {
    if (hosts.length === 0) {
      return of(undefined);
    }

    return from(hosts).pipe(
      mergeMap((host) => {
        return this.api.call('nvmet.host_subsys.create', [{ host_id: host.id, subsys_id: subsystem.id }]);
      }, this.maxConcurrentRequests),
      toArray(),
    );
  }

  removeHostAssociation(subsystem: { id: number }, host: NvmeOfHost): Observable<unknown> {
    return this.api.call('nvmet.host_subsys.query', [[['subsys_id', '=', subsystem.id], ['host_id', '=', host.id]]]).pipe(
      switchMap((connection) => {
        if (connection.length === 0) {
          return of(undefined);
        }

        return this.api.call('nvmet.host_subsys.delete', [connection[0].id]);
      }),
    );
  }

  updateSubsystem(subsystem: { id: number }, params: Partial<NvmeOfSubsystem>): Observable<NvmeOfSubsystem> {
    return this.api.call('nvmet.subsys.update', [subsystem.id, { ...params }]);
  }
}
