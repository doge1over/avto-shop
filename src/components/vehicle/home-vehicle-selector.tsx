"use client"

import { useRouter } from "next/navigation"
import { VehicleSelector } from "./vehicle-selector"

export function HomeVehicleSelector() {
  const router = useRouter()

  return (
    <VehicleSelector
      onSelect={(modificationId) => {
        router.push(`/catalog?modificationId=${modificationId}`)
      }}
    />
  )
}
