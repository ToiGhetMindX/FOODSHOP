import { auth } from "./firebase-config.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

// Đăng nhập bằng Email & Mật khẩu (Luôn về trang chủ để dễ test các tính năng client)
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;

        signInWithEmailAndPassword(auth, email, pass)
            .then(() => {
                alert("Đăng nhập thành công!");
                window.location.href = "index.html";
            })
            .catch((error) => {
                alert("Lỗi đăng nhập: " + error.message);
            });
    });
}

// Đăng nhập bằng tài khoản Google
const btnGoogleLogin = document.getElementById('btn-google-login');
if (btnGoogleLogin) {
    btnGoogleLogin.addEventListener('click', () => {
        const provider = new GoogleAuthProvider();
        signInWithPopup(auth, provider)
            .then(() => {
                alert("Đăng nhập Google thành công!");
                window.location.href = "index.html";
            })
            .catch((error) => {
                alert("Lỗi đăng nhập Google: " + error.message);
            });
    });
}

// Đăng ký tài khoản mới
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-password').value;

        createUserWithEmailAndPassword(auth, email, pass)
            .then(() => {
                alert("Đăng ký tài khoản thành công!");
                window.location.href = "login.html";
            })
            .catch((error) => {
                alert("Lỗi đăng ký: " + error.message);
            });
    });
}