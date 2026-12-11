"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginUser, registerUser } from "../services/auth.api";
import styles from "./AuthView.module.css";

interface AuthViewProps {
    mode: "login" | "register";
}

export default function AuthView({ mode }: AuthViewProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const isLogin = mode === "login";

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {
            if (isLogin) {
                const response = await loginUser({ email, password });

                localStorage.setItem(
                    "access_token",
                    response.access_token
                );

                router.push("/dashboard");
            } else {
                const response = await registerUser({ email, password });
                setMessage(response.message || "Account created successfully.");
            }
        } catch (error: unknown) {
            const apiError = error as {
                response?: {
                    data?: {
                        detail?: string;
                    };
                };
                message?: string;
            };

            setMessage(
                apiError.response?.data?.detail ||
                apiError.message ||
                (isLogin ? "Login failed." : "Registration failed.")
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className={styles.page}>
            <div className={styles.glow} />

            <Link href="/" className={styles.logo}>
                <span className={styles.logoIcon}>S</span>
                SENTINEL
            </Link>

            <div className={styles.container}>
                <div className={styles.brand}>
                    <span className={styles.eyebrow}>
                        APPLICATION OBSERVABILITY
                    </span>

                    <h1>
                        Understand your systems.
                        <span> Find clarity.</span>
                    </h1>

                    <p>
                        Monitor application health, investigate errors and
                        understand performance from one unified platform.
                    </p>
                </div>

                <section className={styles.card}>
                    <div className={styles.cardHeader}>
                        <div className={styles.cardIcon}>S</div>

                        <h2>
                            {isLogin
                                ? "Welcome back"
                                : "Create your account"}
                        </h2>

                        <p>
                            {isLogin
                                ? "Sign in to access your Sentinel workspace."
                                : "Get started with application observability."}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className={styles.form}>
                        <div className={styles.field}>
                            <label htmlFor="email">Email address</label>

                            <input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="password">Password</label>

                            <input
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {message && (
                            <p className={styles.message}>
                                {message}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className={styles.submitButton}
                        >
                            {loading
                                ? "Please wait..."
                                : isLogin
                                    ? "Sign in"
                                    : "Create account"}

                            <span>→</span>
                        </button>
                    </form>

                    <div className={styles.switchAuth}>
                        {isLogin
                            ? "Don't have an account?"
                            : "Already have an account?"}

                        <Link href={isLogin ? "/register" : "/login"}>
                            {isLogin ? "Create account" : "Sign in"}
                        </Link>
                    </div>
                </section>
            </div>

            <footer className={styles.footer}>
                <span>© 2026 Sentinel</span>
                <span>Built for developers.</span>
            </footer>
        </main>
    );
}