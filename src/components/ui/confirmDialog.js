import Swal from "sweetalert2";

/** Asks before something is lost; resolves to true when the user agrees. */
export default async function confirmDialog({ title, text, confirmText, cancelText = "Cancel" }) {
  const { isConfirmed } = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    confirmButtonColor: "#e11d48",
    cancelButtonColor: "#565651",
    reverseButtons: true,
  });
  return isConfirmed;
}
