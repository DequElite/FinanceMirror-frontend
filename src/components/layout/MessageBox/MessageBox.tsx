import { useMessageBox } from '@/context/MessageBox/useMessageBox';
import styles from './styles.module.scss';
import { motion, AnimatePresence } from "framer-motion";
import { Info, CircleAlert, TriangleAlert, CircleCheck, X } from "lucide-react";

const ICONS = {
    info: Info,
    error: CircleAlert,
    warning: TriangleAlert,
    success: CircleCheck,
};

export default function MessageBox() {
    const { messageBoxStack, removeMessageBox } = useMessageBox();

    const closeMessage = (id: string) => {
        removeMessageBox(id);
    }

    return (
        <div className={styles['box']}>
            <AnimatePresence>
                {messageBoxStack.map((msg) => {
                    const Icon = ICONS[msg.type as keyof typeof ICONS] ?? Info;

                    return (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, x: 20, scale: 0.96 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 20, scale: 0.96 }}
                            transition={{ duration: 0.2 }}
                            className={`${styles['msg']} ${styles[msg.type]}`}
                        >
                            <span className={styles['iconBadge']}>
                                <Icon size={18} />
                            </span>

                            <div className={styles['content']}>
                                <h5 className={styles['title']}>
                                    {msg.type.toString().charAt(0).toUpperCase() + msg.type.toString().slice(1)}
                                </h5>
                                <p className={styles['desc']}>
                                    {msg.desc}
                                </p>
                            </div>

                            <button className={styles['close']} onClick={() => closeMessage(msg.id)} aria-label="Close">
                                <svg className={styles['circle']} width="26" height="26" viewBox="0 0 26 26">
                                    <circle
                                        className={styles['progress-ring']}
                                        cx="13"
                                        cy="13"
                                        r="11"
                                        strokeWidth="2"
                                        fill="none"
                                    />
                                </svg>
                                <X size={13} className={styles['closeIcon']} />
                            </button>
                        </motion.div>
                    )
                })}
            </AnimatePresence>
        </div>
    )
}