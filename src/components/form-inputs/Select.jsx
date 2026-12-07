import React from 'react';
import DefaultLabel from './DefaultLabel';
import ValidationError from './ValidationError';
import { getInputClasses } from './input.styles';


const Select = ({ field, value, onChange, className = '', error, ...rest }) => {
  const isLocked = Boolean(field.disabled || field.readOnly);
  const options = Array.isArray(field.options) ? field.options : [];
  const isMulti = Boolean(field.multi || field.multiple);
  const selectValue = isMulti ? (Array.isArray(value) ? value.map(String) : []) : (value ?? "");

  const handleChange = (event) => {
    if (!isMulti) {
      onChange?.(event);
      return;
    }

    onChange?.({
      target: {
        name: field.name,
        value: Array.from(event.target.selectedOptions).map((option) => option.value),
      },
    });
  };

  return (
    <div className="relative flex min-w-0 flex-col gap-1">
      <DefaultLabel label={field.label} required={field.required} />
      <select
        name={field.name}
        value={selectValue}
        onChange={handleChange}
        disabled={isLocked}
        multiple={isMulti}
        size={isMulti ? Math.min(Math.max(options.length, 2), 5) : undefined}
        className={`${getInputClasses(error)} ${className}`}
        aria-invalid={error ? true : undefined}
        {...rest}
      >
        {!isMulti && <option value="">{field.placeholder || `Select ${field.label}`}</option>}
        {options.map((opt, index) => (
          <option key={opt.key || `${field.name}-${opt.value}-${index}`} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <ValidationError error={error} />}
    </div>
  );
};

export default Select;
