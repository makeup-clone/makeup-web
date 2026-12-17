import {Link, useParams} from "react-router";
import {useGetAdminProductByIdQuery} from "../../apis/admin/adminProductApi.ts";
import {ProductForm} from "../../components/admin/ProductForm.tsx";
import { useTranslation } from "react-i18next";

const AdminProductEdit = () => {
    const { t } = useTranslation("admin");
    const { id } = useParams();
    const productId = Number(id);
    const isNew = id === undefined;
    const isValidId = Number.isInteger(productId) && productId > 0;

    const { data: product, isLoading, isError } = useGetAdminProductByIdQuery(productId, {
        skip: isNew || !isValidId,
        refetchOnMountOrArgChange: true,
    });

    if (isNew) {
        return (
            <section className="mx-auto max-w-5xl">
                <ProductForm product={null}/>
            </section>
        );
    }

    if (isLoading) {
        return <p className="py-10 text-center font-manrope text-sm text-olive/70">{t("products.edit.loading")}</p>;
    }

    if (!isValidId || isError || !product) {
        return (
            <div className="py-10 text-center font-manrope text-sm text-olive/70">
                <p>{t("products.edit.notFound")}</p>
                <Link to="/admin/products" className="mt-2 inline-block text-olive-dark underline">{t("products.edit.backToList")}</Link>
            </div>
        );
    }

    return (
        <section className="mx-auto max-w-5xl">
            <ProductForm key={product.id} product={product}/>
        </section>
    );
};

export default AdminProductEdit;
