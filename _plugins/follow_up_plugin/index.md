---
title: Follow Up Plugin
layout: page
permalink: /follow_up_plugin/
nav_order: 4
---
# Follow Up Plugin
{: .no_toc }

## Table of Contents
{: .no_toc .text-delta }

1. TOC
{:toc}

## Description

The **Follow Up Plugin** is a field plugin that records a user's response to a nudge on Noora Health's user events engine, directly from a SurveyCTO form. It sends the same `push-event/respond` event that RapidPro sends, with the platform set to `surveycto`.

The user must already be registered with the user events engine. Otherwise the server returns "User not registered".

## Download

[![Download now](../assets/images/download-button.png)](./follow-up.fieldplugin.zip)

{: .warning }
**Note**: Ensure the file name doesn't contain any trailing numbers like `(1)`, `(2)` which are automatically added by your system if you already have the plugin downloaded. Remove these and ensure the file name follows the format: `follow-up.fieldplugin.zip`

## Testing the Plugin

For general testing steps, please refer to the [Trying Out the Plugins](../trying-out-plugins/) guide.

## Configuration

### Obtaining API Credentials

- **`apiUrl`**: the base URL of the user events engine for your country, for example `https://bd.user-events.noorahealth.org`. Do not include `/push-event`.
- **`apiToken`**: an API token for the user events engine. Contact the Noora Health tech team to obtain one.

{: .important }
**Note**: The test form contains a placeholder token (`YOUR_API_TOKEN`). Replace it before testing.

### Required Parameters

Pass each value from a form field of the same name, for example `type_of_nudge=${type_of_nudge}`.

| Key                              | Mandatory / Optional | Value                                                                                         |
| -------------------------------- | -------------------- | --------------------------------------------------------------------------------------------- |
| `type_of_nudge`                  | Mandatory            | Sub-event type, e.g. `practice`, `warning_sign`, `care_confirmation`, `knowledge`              |
| `behaviour_of_nudge`             | Mandatory            | Behaviour category, e.g. `handwashing`, `exclusive_breastfeeding`                              |
| `type_of_nudge_result`           | Optional             | `confirm` or `deny`. Sent as the `result` query parameter                                     |
| `message`                        | Optional             | Template / message name. Sent as the `template` query parameter and in the body                |
| `mobile_number`                  | Mandatory            | The user's mobile number. The country code is not required                                     |
| `program`                        | Optional             | Program name, e.g. `ghw`, `mch`                                                                |
| `onboarding_method`              | Optional             | How the user was onboarded                                                                     |
| `language`                       | Optional             | Language code, e.g. `ben`                                                                      |
| `current_condition_area`         | Optional             | The user's current condition area, e.g. `anc`, `pnc`                                           |
| `expected_date_of_delivery`      | Optional             | Expected date of delivery                                                                      |
| `date_of_discharge_confirmation` | Optional             | Date of discharge confirmation                                                                 |
| `baby_date_of_birth`             | Optional             | Baby's date of birth                                                                           |
| `user_response`                  | Optional             | The user's response                                                                            |
| `apiUrl`                         | Mandatory            | Base URL of the user events engine                                                             |
| `apiToken`                       | Mandatory            | API token, sent as the `Authorization` header                                                  |

{: .note }
The server only accepts known values for `type_of_nudge`, `behaviour_of_nudge` and `type_of_nudge_result`. If a value is not accepted, the plugin shows the server's error message.

### Field value

The field stores `Yes` when the server accepts the event and `No` when it does not. The reason for the last response, and its time, are shown when the form is reopened.

## Test Form
[Sample Follow Up Form](./extras/test-form/follow-up-plugin-demo.xlsx)
