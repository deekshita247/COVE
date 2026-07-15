import { forwardRef, useState, type InputHTMLAttributes } from "react";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: number;
  onChange: (n: number) => void;
}

const NumberField = forwardRef<HTMLInputElement, Props>(({ value, onChange, onFocus, onBlur, ...rest }, ref) => {
  const [raw, setRaw] = useState(value === 0 ? "" : String(value));

  return (
    <input
      ref={ref}
      type="number"
      value={raw}
      onFocus={(e) => {
        if (value === 0) setRaw("");
        onFocus?.(e);
      }}
      onChange={(e) => {
        const v = e.target.value;
        setRaw(v);
        onChange(v === "" ? 0 : Number(v));
      }}
      onBlur={(e) => onBlur?.(e)}
      {...rest}
    />
  );
});

NumberField.displayName = "NumberField";
export default NumberField;
