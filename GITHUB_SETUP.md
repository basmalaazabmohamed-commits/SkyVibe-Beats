# رفع المشروع إلى GitHub

تم تجهيز المشروع محلياً (Commit جاهز). اتبع الخطوات التالية لرفعه إلى GitHub.

## 1. إنشاء مستودع جديد على GitHub

1. ادخل إلى [github.com](https://github.com) وسجّل الدخول.
2. اضغط **New repository** (أو من القائمة: **+** → **New repository**).
3. اختر اسم المستودع، مثلاً: `MusicAI-WEB`.
4. اختر **Public**.
5. **لا** تضف README أو .gitignore أو رخصة (المشروع جاهز محلياً).
6. اضغط **Create repository**.

## 2. ربط المشروع بالمستودع ورفع الكود

في الطرفية (PowerShell) من مجلد المشروع نفّذ:

```powershell
cd "d:\music with weather\MusicAI WEB"

# استبدل YOUR_USERNAME و REPO_NAME باسم مستخدمك واسم المستودع
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# رفع الفرع master
git branch -M main
git push -u origin main
```

**مثال:** إذا كان اسم المستخدم `ahmed` واسم المستودع `MusicAI-WEB`:

```powershell
git remote add origin https://github.com/ahmed/MusicAI-WEB.git
git branch -M main
git push -u origin main
```

إذا طُلب منك تسجيل الدخول، استخدم:
- **اسم المستخدم:** حساب GitHub
- **كلمة المرور:** Personal Access Token (وليس كلمة مرور الحساب)، من: GitHub → Settings → Developer settings → Personal access tokens.

## 3. (اختياري) تعيين اسمك وإيميلك لـ Git

لظهور اسمك بشكل صحيح في الـ commits على GitHub:

```powershell
git config --global user.email "your-email@example.com"
git config --global user.name "Your Name"
```

بعد ذلك أي commit جديد سيظهر بالاسم والإيميل الصحيح.
