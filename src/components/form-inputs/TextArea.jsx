import React from 'react'
import DefaultLabel from './DefaultLabel'
import ValidationError from './ValidationError';
import { getInputClasses } from './input.styles';

function TextArea({field , value , onChange,className = '', error}) {
    const isDisabled = Boolean(field.disabled);
    const isReadOnly = Boolean(field.readOnly);

    return (
        <div className="relative flex min-w-0 flex-col gap-1">
            <DefaultLabel label={field.label} required={field.required} />
            <textarea
                name={field.name}
                rows={field.rows || 4}
                value={value}
                onChange={onChange}
                placeholder={field.placeholder}
                disabled={isDisabled}
                readOnly={isReadOnly}
                className={`${getInputClasses(error)} resize-y ${className}`}
                aria-invalid={error ? true : undefined}
            />
            {error && <ValidationError error={error} />}
        </div>
    )
}

export default TextArea
