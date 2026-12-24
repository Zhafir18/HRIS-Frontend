import { useEffect, useState } from "react";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";

const TYPING_PAUSE_MS = 350;
const NOT_LOADED = { key: "", slip: null, data: null, error: "" };

const isSamePayslip = (a, b) => a?.user_id === b?.user_id && a?.month === b?.month && a?.year === b?.year;

/**
 * The BPJS and PPh 21 lines the server calculates for a slip; null turns it off.
 * data keeps the last figures of this payslip while new ones load, and isCurrent tells which they are.
 */
export default function useStatutory(slip) {
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState(NOT_LOADED);
  const key = slip && JSON.stringify({ slip, version });

  useEffect(() => {
    if (!key) return;
    const { slip } = JSON.parse(key);
    let isCurrent = true;
    const timer = setTimeout(() => {
      api
        .post("/salary/preview", slip)
        .then((res) => isCurrent && setLoaded({ key, slip, data: res.data.data, error: "" }))
        .catch((err) => isCurrent && setLoaded({ key, slip, data: null, error: errorMessage(err) }));
    }, TYPING_PAUSE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [key]);

  return {
    data: slip && isSamePayslip(slip, loaded.slip) ? loaded.data : null,
    error: slip && loaded.key === key ? loaded.error : "",
    isCurrent: Boolean(slip) && loaded.key === key && !loaded.error,
    reload: () => setVersion(version + 1),
  };
}
