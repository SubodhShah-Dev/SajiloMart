import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { getCurrentUser, refreshSession } from "../services/api";
import type { AppDispatch } from "../store";
import {
  clearAuth,
  selectAuthStatus,
  setAuthLoading,
  setCredentials,
} from "../store/slices/authSlice";
import { readAuthIntent } from "../lib/authIntent";
import { completeAuthIntent } from "../lib/completeAuthIntent";
import { hydrateAccountData } from "./hydrateAccountData";

export function useAuthBootstrap(): void {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const status = useSelector(selectAuthStatus);
  const started = useRef(false);

  useEffect(() => {
    if (started.current || status !== "idle") {
      return;
    }

    started.current = true;
    dispatch(setAuthLoading());

    // A full reload that signs the user in (the Google OAuth round-trip returns
    // to the home page) must still finish the cart/wishlist action that started
    // the sign-in. Without a pending intent this must not navigate at all.
    const replayPendingIntent = async () => {
      if (readAuthIntent() !== null) {
        await completeAuthIntent(dispatch, navigate, "/");
      }
    };

    void (async () => {
      try {
        const user = await getCurrentUser();
        dispatch(setCredentials(user));
        await hydrateAccountData(dispatch);
        await replayPendingIntent();
        return;
      } catch {
        // The access token may have expired; try the refresh cookie once.
      }

      try {
        const user = await refreshSession();
        dispatch(setCredentials(user));
        await hydrateAccountData(dispatch);
        await replayPendingIntent();
      } catch {
        dispatch(clearAuth());
      }
    })();
  }, [dispatch, navigate, status]);
}
