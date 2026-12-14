import { createContext, useContext } from 'react'

export const EstimateContext = createContext(null)

// Any page can call useEstimate() to read or change the visitor's choices.
export function useEstimate() {
  const context = useContext(EstimateContext)
  if (!context) {
    throw new Error('useEstimate must be used inside EstimateProvider')
  }
  return context
}