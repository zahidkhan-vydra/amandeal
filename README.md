# AmandeAl Website Final Files

Am = Amazon, e = eBay, Al = Alibaba.
Tagline: Aman ke saath, sahi deal ke saath.

## Tayyar hai
- Firebase project: amandeal
- Firebase web config code me lag gaya hai
- Admin email login form me pehle se likha aayega
- Admin User UID Firestore Rules file me lag gaya hai
- Firestore database aur Rules publish ho chuke hain
- Products, social links, support messages, newsletter aur click count ka code hai
- Admin password ke baad PIN unlock hoga

## Ab kya karna hai
1. GitHub par new repository banao, name: amandeal
2. Is folder ke andar wali saari files GitHub par upload karo
3. Folder ko zip ki surat me upload mat karo, pehle computer par extract karo
4. GitHub repo Settings > Secrets and variables > Actions me ek secret add karo:
   Name: FIREBASE_SERVICE_ACCOUNT
   Value: Firebase service account ki private key JSON
5. Service account key mujhe ya kisi ko mat bhejo. Sirf GitHub secret me paste karo.
6. Code main branch par upload hote hi GitHub Actions website build karke Firebase Hosting par live karega.

## Admin kaise khulega
Website ke footer me Admin Login hai, ya AmandeAl logo 5 dafa tap karo.
Pehle Admin email aur password, phir PIN.
Pehli dafa PIN set hoga.

## Pehle products save karo
Admin login ke baad Add Product section me button hai:
Save demo products to Firebase
Usay ek dafa dabao. Phir products database se aayenge aur tum edit ya delete kar sakoge.

## Social media links
Admin > Social Media Links me apne links paste karo aur Save dabao.
Footer me icons khud aa jayenge.

## Zapier se social media post
1. Zapier par new Zap banao.
2. Trigger choose karo: Webhooks by Zapier, phir Catch Hook.
3. Zapier jo webhook URL de, woh copy karo.
4. Website Admin me Zapier Social Media Automation section me URL paste karke Save Zapier dabao.
5. Send Test Product dabao, phir Zapier me test data check karo.
6. Zapier Action me apna social media choose karo, maslan Facebook Pages par Create Page Post.
7. Post ke message me caption field lagao, photo me image field, link me productUrl field.
8. Zap publish kar do.

Us ke baad jab tum Admin me new product add karoge, website product Zapier ko bhej degi aur Zapier social media par post karega.
Purane products khud ek saath nahi jayenge. Har purane product ke samne Send to Zapier button hai. Ek din me bohat zyada posts mat bhejo, warna spam lag sakta hai.
Webhook URL kisi ko mat bhejo.

## Warning
Admin password aur PIN kabhi code me mat likho. Mujhe bhi mat bhejo.
Firebase web config secret nahi hoti, asal safety Admin login aur Firestore Rules se aati hai.
