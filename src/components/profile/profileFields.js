export const CONTRACT_TYPES = {
  PERMANENT: "Permanent",
  CONTRACT: "Contract",
  INTERN: "Intern",
};

export const hasEnd = (contractType) => contractType === "CONTRACT" || contractType === "INTERN";

/** Form fields hold text; an empty one is saved as null. */
export const toForm = (profile, names) =>
  Object.fromEntries(names.map((name) => [name, String(profile[name] ?? "")]));

export const toPayload = (form) =>
  Object.fromEntries(Object.entries(form).map(([name, value]) => [name, value.trim() || null]));
