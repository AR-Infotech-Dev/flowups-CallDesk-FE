function DefaultLabel({ label, required }) {
    return (
        <label className="text-xs font-medium text-slate-600">
            {label}
            {required ? <span className="text-red-500"> *</span> : null}
        </label>
    );
}

export default DefaultLabel;
