'use client'

import {InputHTMLAttributes, SelectHTMLAttributes} from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    errorText: string;
    isError: boolean;
    svg?: React.ReactNode;
}

export default function Input({label, errorText, isError, svg, ...rest}: InputProps) {
    return (
        <div className={`relative w-[100%] min-h-[10vh] flex flex-col justify-center items-center gap-1.5`}>
            <label
                className="text-[1rem] text-[#485567] font-medium position-a"
            >
                {label}
            </label>
            <div
                className='w-full p-3.5 box-border border-1 border-[#E2E8F0] rounded-[12px] outline-none placeholder:text-[#90A1B9] text-[1rem] bg-[#FFFFFF] flex items-center gap-2.5'
            >
                {svg && (
                    <span className="flex items-center justify-center shrink-0 text-[#94A3B8]">
                       {svg}
                   </span>
                )}
                <input
                    className='w-full text-[#94A3B8] outline-none placeholder:text-[#90A1B9] text-[1rem] bg-[#FFFFFF]'
                    {...rest}
                />
            </div>
            {isError && errorText !== '' && <p className="top-0 text-[0.9rem] text-[#F21313]">*{errorText}</p>}
        </div>
    )
}


interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label: string
    errorText: string
    isError: boolean
    options: { value: string; label: string }[]
    placeholder?: string
    svg?: React.ReactNode;
}

export function SelectInput({
                                label,
                                errorText,
                                isError,
                                options,
                                placeholder = "Select an option",
                                svg,
                                ...rest
                            }: SelectInputProps) {
    return (
        <div className="relative w-[100%] min-h-[10vh] flex flex-col justify-center items-center gap-1.5">
            <label className="text-[1rem] text-[#485567] font-medium w-full text-center">
                {label}
            </label>

            <div className="relative w-full">
                {svg && (
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 flex items-center justify-center shrink-0 text-[#94A3B8]">
                        {svg}
                    </span>
                )}

                <select
                    className={`
                        w-full text-[1rem] p-3.5 box-border
                        border-1 border-[#E2E8F0] rounded-[15px]
                        outline-none bg-[#FBFCFD]
                        appearance-none cursor-pointer
                        pr-10
                        ${svg ? "pl-11" : ""}
                        ${rest.value === "" || rest.value === undefined
                        ? "text-[#979797]"
                        : "text-[#94A3B8]"
                    }
                    `}
                    {...rest}
                >
                    <option value="" disabled hidden>
                        {placeholder}
                    </option>
                    {options.map((opt) => (
                        <option
                            key={opt.value}
                            value={opt.value}
                            className="text-[#485567]"
                        >
                            {opt.label}
                        </option>
                    ))}
                </select>

                {/* Custom chevron */}
                <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2">
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M4 6L8 10L12 6"
                            stroke="#94A3B8"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </div>
            </div>

            {isError && errorText !== "" && (
                <p className="w-full text-left text-[0.9rem] text-[#F21313]">
                    *{errorText}
                </p>
            )}
        </div>
    )
}