import {Link, useNavigate} from "react-router";
import {Button} from "../components/ui/Button.tsx";
import { useTranslation } from "react-i18next";

const NotFound = () => {
    const { t } = useTranslation("pages");
    const navigate = useNavigate();

    return (
        <div className="flex font-manrope min-h-[40vh] sm:min-h-[70vh] flex-col items-center justify-center px-4 mb-4 text-center bg-white">
            <p className="text-5xl font-bodoni font-bold uppercase tracking-widest text-olive">
                404
            </p>

            <h1 className="mt-2 text-2xl font-semibold text-neutral-900 sm:text-3xl">
                {t("notFound.title")}
            </h1>

            <p className="mt-2 max-w-sm text-sm text-neutral-600">
                {t("notFound.description")}
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-1">
                <Button
                    variant="soft"
                    onClick={() => navigate(-1)}
                    className="w-28 py-2 rounded-r-none"
                >
                    {t("notFound.back")}
                </Button>

                <Link
                    to={"/"}
                    className="rounded-r-full bg-olive w-28 px-4 py-2 text-sm font-medium text-white transition hover:bg-olive-light"
                >
                    {t("notFound.home")}
                </Link>
            </div>
        </div>
    );
};

export default NotFound;