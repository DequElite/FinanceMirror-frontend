import { useMessageBox } from '@/context/MessageBox/useMessageBox';
import styles from './styles.module.scss';
import { motion, AnimatePresence } from "framer-motion";

export default function MessageBox() {
    const { messageBoxStack, removeMessageBox } = useMessageBox();

    const closeMessage = (id: string) => {
        removeMessageBox(id);
    }

    return (
        <div className={`${styles['box']}`}>
            <AnimatePresence>
                {messageBoxStack.map((msg) => (
                <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, x: 20 }}  
                    animate={{ opacity: 1, x: 0 }}    
                    exit={{ opacity: 0, x: 20 }} 
                    transition={{ duration: 0.2 }}
                    className={`${styles['msg']} ${styles[msg.type]}`}
                >
                    <h5 className={styles['title']}>
                        {msg.type.toString().charAt(0).toUpperCase() + msg.type.toString().slice(1)}
                    </h5>
                    <p className={styles['desc']}> 
                        {msg.desc}
                    </p>
                    <button className={styles['close']} onClick={() => closeMessage(msg.id)}>
                        <svg className={styles['circle']} width="26" height="26" viewBox="0 0 26 26">
                            <circle
                                className={styles['progress-ring']}
                                cx="13"
                                cy="13"
                                r="11"
                                stroke="#B3B3B3"
                                strokeWidth="2"
                                fill="none"
                            />
                            <path
                                d="M15.7083 10.292L10.2916 15.7087M10.2916 10.292L15.7083 15.7087"
                                stroke="#B3B3B3"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </motion.div>
                ))}
            </AnimatePresence>
        </div>
    )
}