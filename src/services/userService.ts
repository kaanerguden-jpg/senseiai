import { db, auth } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';

/**
 * Kullanıcının kariyer alanı ve hedeflerini Firestore'a kaydeder.
 * 
 * @param kariyerAlani - Kullanıcının yöneldiği kariyer alanı (örn: "Yazılım Mühendisliği")
 * @param buyukHedefler - Kullanıcının belirlediği büyük hedeflerin listesi
 * @returns {Promise<void>}
 */
export const kariyerVerisiniKaydet = async (kariyerAlani: string, buyukHedefler: string[]): Promise<void> => {
    // Mevcut oturum açmış kullanıcıyı al
    const currentUser = auth.currentUser;

    // Kullanıcı kontrolü
    if (!currentUser) {
        throw new Error("İşlem yapılamadı: Kullanıcı oturum açmamış.");
    }

    // Kullanıcının Firestore doküman referansı
    const userRef = doc(db, "users", currentUser.uid);

    try {
        // updateDoc ile verileri güncelle (merge eder)
        await updateDoc(userRef, {
            career: kariyerAlani,          // Mevcut 'career' alanını günceller
            careerGoals: buyukHedefler     // Yeni 'careerGoals' alanı oluşturur
        });
        
        console.log("Kariyer verileri başarıyla kaydedildi.");
    } catch (error) {
        console.error("Kariyer verileri kaydedilirken hata oluştu:", error);
        throw error; // Hatayı çağıran yere fırlat
    }
};
