import { useState } from "react";

export default function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);
  const basculer = () => setValue((v) => !v);
  return [value, basculer];
}
