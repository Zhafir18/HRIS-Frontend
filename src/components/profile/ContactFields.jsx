import { TextField } from "../ui/Field";

/** Phone and emergency contact; field(name) gives the value and onChange. */
export default function ContactFields({ field }) {
  return (
    <>
      <TextField id="profile-phone" label="Phone" type="tel" maxLength={30} {...field("phone")} />
      <TextField
        id="profile-emergency-name"
        label="Emergency contact name"
        maxLength={100}
        {...field("emergency_name")}
      />
      <TextField
        id="profile-emergency-phone"
        label="Emergency contact phone"
        type="tel"
        maxLength={30}
        {...field("emergency_phone")}
      />
    </>
  );
}
