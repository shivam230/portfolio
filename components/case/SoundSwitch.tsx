"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import SoundIcon from "@/components/SoundIcon";
import { haptic, installHaptics } from "@/lib/haptics";
import { installSfxUnlock, loadSfxPref, play, setSfxEnabled, sfxState, subscribeSfx, unlockSfx, type SfxState } from "@/lib/sfx";

/*
 * Same switch as the home page: sound is on by default and wakes on the first click,
 * tap or key. A speaker: white when on, slashed and muted when off; until the
 * first tap it waits in grey with its waves breathing, instead of claiming to be on.
 */
export default function SoundSwitch() {
  const [sound, setSound] = useState<SfxState>("armed");
  const intent = useRef<boolean | null>(null);
  // Rendered into <body>, outside the page wrapper, so the edge blur never covers it.
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setSfxEnabled(loadSfxPref());
    const off = subscribeSfx(() => setSound(sfxState()));
    setSound(sfxState());
    const uninstall = installSfxUnlock();
    installHaptics();
    setHost(document.body);
    return () => {
      off();
      uninstall();
    };
  }, []);

  // The press itself wakes audio, which can flip the label before the click lands,
  // so decide from what the switch showed when it was pressed.
  const toggle = () => {
    const on = intent.current ?? sound !== "on";
    intent.current = null;
    setSfxEnabled(on);
    haptic("toggle");
    if (on) {
      unlockSfx();
      play("toggle");
    }
  };

  if (!host) return null;
  return createPortal(
    <button
      type="button"
      className="snd"
      aria-pressed={sound === "on"}
      data-state={sound}
      onPointerDown={() => {
        intent.current = sound !== "on";
      }}
      onClick={toggle}
      aria-label="Sound"
      title={sound === "on" ? "Turn sound off" : "Turn sound on"}
    >
      <SoundIcon />
    </button>,
    host,
  );
}
