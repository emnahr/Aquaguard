import { useContext } from "react";
import { BuildingContext } from "../context/BuildingContext";

export default function useBuilding() {
  return useContext(BuildingContext);
}
