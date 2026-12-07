import React from 'react'
import DefaultLabel from './DefaultLabel'
import ValidationError from './ValidationError'
import { getInputClasses } from './input.styles'

const Input = ({
  field,
  value,
  onChange,
  onBlur = () => {},
  onFocus = () => {},
  placeholder,
  className = '',
  disabled,
  error,
  ...rest
}) => {
  const isDisabled = Boolean(disabled || field.disabled)
  const isReadOnly = Boolean(field.readOnly)

  return (
    <div className='flex min-w-0 flex-col gap-1 p-0 relative'>
      <DefaultLabel label={field.label} required={field.required} />
      <input
        type={field.type}
        name={field.name || ''}
        value={value ?? ''}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder ?? field.placeholder ?? ''}
        required={field.required}
        min={field.type == 'number' ? field.min : null}
        max={field.type == 'number' ? field.max : null}
        step={field.type == 'number' ? field.step : undefined}
        className={`${getInputClasses(error)} ${className}`}
        aria-invalid={error ? true : undefined}
        disabled={isDisabled}
        readOnly={isReadOnly}
        {...rest}
      />
      {error && <ValidationError error={error} />}
    </div>
  )
}

export default Input
