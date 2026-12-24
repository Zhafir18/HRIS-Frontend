import { errorMessage } from "../store/TaskStore";
import api from "./axios";

const saveFile = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// The answer was requested as a file, so the error text arrives as one too.
const reasonOf = async (err) => {
  if (!err.response) return "Please check your connection and try again.";
  try {
    return errorMessage({ response: { data: JSON.parse(await err.response.data.text()) } });
  } catch {
    return "Something went wrong";
  }
};

/** Saves a file from the API. Throws an Error whose message can be shown. */
export default async function downloadFile(url, name, params) {
  let res;
  try {
    res = await api.get(url, { params, responseType: "blob" });
  } catch (err) {
    throw new Error(await reasonOf(err), { cause: err });
  }
  saveFile(res.data, name);
}
