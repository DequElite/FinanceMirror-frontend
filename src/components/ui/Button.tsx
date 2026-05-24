import Link from "next/link";

interface ButtonProps {
    text: string;
    onClick: () => void;
    disabled?: boolean;
    type?: "reset" | "button" | "submit" | undefined;
}

export default function Button(props: ButtonProps) {
    return (
        <button 
            onClick={props.onClick} 
            className={`w-[100%] h-[5vh] flex justify-center items-center rounded-[15px] bg-[#0F172A] text-[#FFFFFF] disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer`}
            disabled={props.disabled}
            type={props.type}
        >
            {props.text}
        </button>
    )
}
