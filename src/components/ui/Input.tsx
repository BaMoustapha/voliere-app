import React, { forwardRef } from 'react'

const base = [
  'w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5',
  'text-white placeholder-gray-500 text-sm',
  'focus:outline-none focus:border-blue-500',
].join(' ')

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', ...props }, ref) => (
    <input ref={ref} className={`${base} ${className}`} {...props} />
  )
)
Input.displayName = 'Input'

export function Select({ className = '', children, ...props }: SelectProps) {
  return (
    <select className={`${base} ${className}`} {...props}>
      {children}
    </select>
  )
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-sm text-gray-400 block mb-1.5">{label}</label>
      {children}
    </div>
  )
}
