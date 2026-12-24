/*
 * AI-NOTICE:Schema-Version=0.1
 * AI-NOTICE:License=GPL-3.0-only
 * AI-NOTICE:Project=genasis
 * AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
 */

import { marker as T } from '@biesbjerg/ngx-translate-extract-marker';

export const helptextSystemSupport = {
  proactive: {
    title: T('Proactive Support'),
    instructions: T('This upstream support service is not available through TranscendNAS.'),
    primary_contact: T('Primary Contact'),

    secondary_contact: T('Secondary Contact'),

    dialog_message: T('Successfully saved proactive support settings.'),
    dialog_unavailable_title: T('Warning'),
    dialog_unavailable_warning: T('Proactive support settings is not available.'),
  },

  bug: {
    message: {
      placeholder: T('Please describe:\n1. Steps to reproduce\n2. Expected Result\n3. Actual Result\n\nPlease use English for your report.'),
    },
  },

  review: {
    message: {
      placeholder: T('Share your thoughts on our product\'s features, usability, or any suggestions for improvement.'),
      placeholder_additional: T('Any part of TranscendNAS that you like in particular?'),
    },
    vote_for_new_features: T('Open work and known problems are listed in the <a target="_blank" href="https://github.com/P1R4N351/TranscendNAS/blob/transcendnas/TRACKER.md">TranscendNAS tracker</a>.'),
  },

  token: {
    tooltip: T('OAuth Token for current session'),
  },

  type: {
    tooltip: T('Select <i>Bug</i> when reporting an issue or <i>Suggestion</i> when requesting new functionality.'),
  },

  name: {
    tooltip: T('Enter the name of the contact person.'),
  },

  email: {
    tooltip: T('Enter the email of the contact person. Use the format <i>name</i>@<i>domain.com</i>.'),
  },

  cc: {
    tooltip: T('Email addresses to receive copies of support messages. Use the format <i>name</i>@<i>domain.com</i>. Separate entries by pressing <code>Enter</code>.'),
    err: T('Email addresses must be entered in the format \
  <i>local-name</i>@<i>domain.com<i>, with entries separated by pressing \
  <code>Enter</code>.'),
  },

  phone: {
    tooltip: T('Enter the phone number of the contact person.'),
  },

  category: {
    placeholder: T('Category'),
    tooltip: T(
      `This field remains empty until a token is obtained.
      Choose the category that best describes the bug or feature being reported.`,
    ),
  },

  environment: {
    tooltip: T('Select the appropriate environment.'),
  },

  criticality: {
    tooltip: T('Select the appropriate level of criticality.'),
  },

  attach_debug: {
    tooltip: T(
      'Set to generate and attach to the new issue a report\
 containing an overview of the system hardware, build\
 string, and configuration. This can take several\
 minutes.',
    ),
  },

  title: {
    tooltip: T('Enter a descriptive title for the new issue.'),
  },

  body: {
    tooltip: T(
      'Enter a one to three paragraph summary of the issue.\
 Describe the problem and provide any steps to\
 replicate the issue.',
    ),
  },

  screenshot: {
    tooltip: T('Select one or more screenshots that illustrate the problem.'),
  },

  update_license: {
    license_placeholder: T('License'),
    reload_dialog_title: T('Reload the page'),
    reload_dialog_message: T('Reload the page for the license to take effect.'),
    reload_dialog_action: T('Reload now'),
  },

  is_production_error_dialog: {
    title: T('Error Updating Production Status'),
  },

  is_production_dialog: {
    message: T('Production status successfully updated'),
  },

  docHub: T('<a href="https://github.com/P1R4N351/TranscendNAS#readme" target="_blank" rel="noopener noreferrer">\
 TranscendNAS documentation</a> - Installation and operation.'),

  forums: T('<a href="https://github.com/P1R4N351/TranscendNAS/blob/transcendnas/TRACKER.md" target="_blank" rel="noopener noreferrer">\
 TranscendNAS tracker</a> - Known problems and open work.'),

  updateTxt: T('Update License'),
  enterTxt: T('Add License'),
  ticket: T('Report an issue'),
  debugSizeLimitWarning: T('The ticket was created successfully (see link below), but the debug file\
   failed to attach. Please download the debug manually \
   (System → Advanced → Save Debug), upload it to a third-party storage service and provide\
    a link in the issue comment.'),

  attachmentsFailed: {
    title: T('Attachments not uploaded'),
    message: T('Ticket was created, but we were unable to upload one or more attachments.'),
  },
};
