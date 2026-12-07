import logoSrc from '../../assets/untouched-logo.svg'
import {Link} from "react-router";

const Logo = () => {
    return (
        <>
            <div className={"flex justify-start items-center hover:cursor-pointer"}>
                <Link to={"/"}>
                    <img src={logoSrc} className="h-auto w-28 max-h-9 sm:w-36 sm:max-h-11 md:w-44 md:max-h-12 lg:max-w-50 lg:max-h-14 select-none object-contain" draggable={false} alt="UNTOUCHED" />
                </Link>
            </div>
        </>
    )
}

export default Logo;