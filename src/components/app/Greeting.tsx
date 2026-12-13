"use client";

import { useSyncExternalStore } from "react";
import { partOfDay } from "@/lib/format";

const subscribe = () => () => {};
const getHour = () => new Date().getHours();
// The server can't know the visitor's time zone, so it renders a neutral greeting.
const getServerHour = () => null;

export function Greeting({ firstName }: { firstName: string }) {
  const hour = useSyncExternalStore(subscribe, getHour, getServerHour);
  const opener = hour === null ? "Welcome back" : `Good ${partOfDay(hour)}`;
  return (
    <>
      {opener}, {firstName}.
    </>
  );
}
