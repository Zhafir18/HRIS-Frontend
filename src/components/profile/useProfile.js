import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";

/**
 * Loads a profile. owner: "me" or a user id. It stays in the component and not
 * in a store: salary and emergency contacts must be gone once it closes.
 */
export default function useProfile(owner) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ profile: null, error: "" });

  useEffect(() => {
    let isCurrent = true;
    api
      .get(`/profiles/${owner}`)
      .then((res) => isCurrent && setState({ profile: res.data.data ?? {}, error: "" }))
      .catch((err) => isCurrent && setState({ profile: null, error: errorMessage(err) }));
    return () => {
      isCurrent = false;
    };
  }, [owner, version]);

  const retry = useCallback(() => {
    setState({ profile: null, error: "" });
    setVersion((value) => value + 1);
  }, []);

  return { ...state, retry };
}
