import styles from "./styles.module.scss"

interface LoadingProps {
    label?: string
}

export default function Loading({ label = "Loading..." }: LoadingProps) {
    return (
        <div className={styles.wrapper}>
            <div className={styles.spinner}>
                <div className={styles.spinnerInner} />
            </div>
            {label && <p className={styles.label}>{label}</p>}
        </div>
    )
}