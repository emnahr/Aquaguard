import { createContext } from "react";

export const ThemeContext = createContext({
  sombre: false,
  basculerSombre: () => {},
});
