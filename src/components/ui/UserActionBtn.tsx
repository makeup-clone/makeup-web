import type {ButtonHTMLAttributes} from "react";

interface UserActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode,
    onClick?: () => void,
}

// const hoverStyle1 = "hover:border-gray-900 border-b py-1 border-transparent transition-colors duration-200";
const hoverStyle2 = "hover:bg-olive-light/25 text-olive rounded-lg transition-colors duration-200";

const UserActionBtn = ( {children, onClick, ...buttonProps}:UserActionProps ) => {
    return (
        <>
            <button
                onClick={onClick}
                className={`size-10 sm:size-10 cursor-pointer flex items-center justify-center ${hoverStyle2}`}
                {...buttonProps}
            >
                {children}
            </button>
        </>
    )
}

export default UserActionBtn;