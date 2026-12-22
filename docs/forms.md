# Spendora web forms and validation

Apply these conventions alongside the [Angular instructions](../AGENTS.md), [state guide](state.md) and [HTTP guide](http.md). Examples describe behavior for approved features. They do not authorize creating forms, endpoints or business rules.

## Form ownership and types

- Use typed Signal Forms from `@angular/forms/signals` by default. Choose typed Reactive Forms only for a documented technical limitation or integration need. Avoid template-driven forms initially. Keep each form on one approach.
- Use one typed draft signal as the form model. Bind controls through `form()` and `FormField`. Keep validation and interaction state on the form. Avoid copying live field values to a second store.
- Reuse the same form for create and edit when the fields and rules align. Initialize a fresh draft for creation or a copy of the selected record for editing. Reset touched state, stale errors and submission state when changing records. Do not mutate the list item while editing. Respect the discard policy before replacing a dirty draft.
- The page coordinates create or update and the API call through its service or store. The form handles interaction and validation. Split forms when their rules or workflows differ materially.
- Keep a separate form model when the draft differs from the HTTP request. Explicitly map approved fields to the verified DTO. Exclude UI-only fields such as password confirmation. Never submit the full draft by default. Reuse a type only when its fields and semantics genuinely match.

## Validation and feedback

- Keep simple rules next to the form. Extract complex, conditional or cross-field validators into focused files within the feature. Move genuinely reusable validators, such as a shared monetary input rule, to `shared/` when needed.
- Mirror confirmed input constraints for immediate feedback. Keep ownership, persisted uniqueness, financial rules and final validation on the server. Never infer a missing rule from an example.
- Use visible Spanish labels and Spanish validation messages. Hide initial errors. Show a field error after the field is touched or a submission is attempted. Clear resolved errors. Keep invalid submission available for feedback before an attempt. Focus the first invalid field after a failed submit where possible.
- Associate each control with its label and error text. Expose invalid state to assistive technology. Provide a perceivable form-level message for errors without a corresponding field. Verify keyboard navigation and focus in dialogs and side panels.
- Map `ValidationProblemDetails.errors` from public field paths to controls. Preserve multiple messages. Surface unknown paths and request-wide failures in the form summary. Clear stale server errors for the edited field without erasing unrelated errors. Preserve entered values on recoverable failures and avoid duplicate global notifications.

## EUR amounts

- Keep the raw draft as text while editing. Prefer a comma for decimal input and Spanish formatting for display. Accept a decimal point when unambiguous. Validate the entire input before normalization. Do not parse a numeric prefix with `parseFloat()`, strip punctuation blindly, or silently truncate or round extra digits.
- Accept up to two fractional digits. Accept Spanish thousands grouping only when unambiguous, with correctly placed groups. Reject malformed or ambiguous values and explain how to re-enter them. Example in Spanish: “Escribe 1250 para mil doscientos cincuenta euros o 1,25 para un euro y veinticinco céntimos.”
- After validation, normalize for the verified API and send a JSON number without currency symbols or grouping. Keep calendar and period rules separate. An empty field is not zero. Follow the use case for required values, nulls, signs, zero and supported range. Confirm those constraints and server-side handling of excess precision in the relevant plan. The two-digit rule here applies to monetary input.

| Typed text | Expected result |
| --- | --- |
| `12` | Accept, send `12` |
| `12,5` | Accept, send `12.5` |
| `12,50` | Accept, send `12.5` |
| `12.50` | Accept, send `12.5` |
| `1.250,75` | Accept, send `1250.75` |
| `12,345` | Reject excess precision |
| `1.250` | Reject ambiguous grouping or decimal precision |
| `1.25,75` | Reject malformed grouping |
| `12,50abc` | Reject trailing characters |

### Range and precision

Before implementing the first amount field, agree on input and aggregate limits with the API. Validate the full text before numeric conversion. SQL `decimal(18,2)` can store amounts whose cents JavaScript numbers cannot distinguish. Test adjacent cents at the agreed limit, negative and zero values where allowed, overflow, excess precision and the JSON round trip. Confirm what the API accepts before representing the range in the form.

## Submission and verification

- Use one submission path for keyboard and button activation. While pending, prevent repeated execution, disable the relevant submit button and show local progress. Classify the outcome before deciding whether another submission is allowed. Follow the [expense recovery table](errors.md).
- **Confirmed rejection.** Keep the draft open, explain the error and allow correction and deliberate resubmission.
- **Confirmed success.** Close or reset the editor. If refreshing the list fails, explain that the save succeeded and offer only a read retry. Never send a second write for a failed reload.
- **Unknown outcome.** A lost response can follow a committed write. End the pending indicator but keep normal submission unavailable. Preserve the draft in memory within the same session and offer “Comprobar movimientos”. Reconcile against fresh data for the original account and month. A matching date and amount cannot prove identity. If unresolved, explain the uncertainty before any deliberate resubmission. Never retry automatically. Clear the draft when the session ends or the account changes.
- On cancellation, navigation, record switch or month change, confirm before discarding meaningful unsaved changes. Avoid prompting after confirmed success or when unchanged.
- Verify that a lost response after a server commit cannot trigger another POST through Enter, double-click, retry or list reload. Verify rejection still permits correction.
- Place tests beside the form. Cover creation and editing, reset between records, unchanged source data on cancel, validation timing, focus, server field errors, unknown fields, correction and resubmission. Verify double-click and Enter while pending cause a single write. Check recovery after a failed save.
- Exercise all monetary examples above, including the numeric request payload, and test the approved sign, range and empty-value rules. Verify the form works by keyboard and on mobile as well as desktop.
