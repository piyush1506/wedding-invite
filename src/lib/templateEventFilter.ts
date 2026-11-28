import type { EventDetails, EventRecord, GuestRecord } from '../types/invitation';

/**
 * Mirrors Utsavy's per-guest event filtering:
 * When an event uses `function_access_mode === 'per_guest'` and the guest has
 * specific allowed ceremonies, only those ceremonies are shown in the invite.
 */
export function filterDetailsForGuest(
  event: EventRecord,
  guest: GuestRecord
): EventDetails {
  const details = event.details;
  if (
    event.function_access_mode !== 'per_guest' ||
    !guest.allowed_ceremony_ids ||
    guest.allowed_ceremony_ids.length === 0
  ) {
    return details;
  }

  const allowed = new Set(guest.allowed_ceremony_ids);
  const filteredEvents = details.events.filter((ev) => allowed.has(ev.id));

  return {
    ...details,
    events: filteredEvents.length > 0 ? filteredEvents : details.events,
  };
}
