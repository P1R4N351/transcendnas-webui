import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import {
  DisconnectedMessageComponent,
} from 'app/pages/signin/disconnected-message/disconnected-message.component';

describe('DisconnectedMessageComponent', () => {
  let spectator: Spectator<DisconnectedMessageComponent>;
  const createComponent = createComponentFactory({
    component: DisconnectedMessageComponent,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('shows "Connecting to TranscendNAS" message', () => {
    expect(spectator.fixture.nativeElement).toHaveText('Connecting to TranscendNAS');
    expect(spectator.fixture.nativeElement).toHaveText('Make sure the TranscendNAS system is powered on and connected to the network.');
  });
});
