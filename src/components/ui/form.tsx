import * as React from 'react'
import { Label } from './label'

export const Form = ({ children, ...props }: React.FormHTMLAttributes<HTMLFormElement>) => {
  return <form {...props}>{children}</form>
}

export const FormField = ({ children }: { children: React.ReactNode }) => {
  return <div className="space-y-2">{children}</div>
}

export const FormLabel = Label
export const FormControl = ({ children }: { children: React.ReactNode }) => <>{children}</>
export const FormMessage = ({ children }: { children?: React.ReactNode }) => {
  if (!children) return null
  return <p className="text-sm text-destructive">{children}</p>
}
