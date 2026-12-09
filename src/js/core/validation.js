// Sri Lankan National Identity Card (NIC) number formats:
// old: 9 digits followed by V or X (any case), new: 12 digits.
const OLD_NIC = /^[0-9]{9}[vVxX]$/;
const NEW_NIC = /^[0-9]{12}$/;

/** Returns true when `value` matches the old or new NIC number format. */
export function isValidNic(value) {
  return OLD_NIC.test(value) || NEW_NIC.test(value);
}
