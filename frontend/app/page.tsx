import Link from "next/link";
import styles from "./Home.module.css";

const features = [
    {
        number: "01",
        title: "Application Logs",
        description:
            "Collect, search and investigate application logs from a centralized workspace.",
        icon: "≡",
    },
    {
        number: "02",
        title: "Performance Metrics",
        description:
            "Understand application performance through real-time metrics and visualizations.",
        icon: "⌁",
    },
    {
        number: "03",
        title: "Distributed Tracing",
        description:
            "Follow requests across services and identify where performance bottlenecks occur.",
        icon: "◎",
    },
];

export default function Home() {
    return (
        <main className={styles.page}>
            <nav className={styles.navbar}>
                <Link href="/" className={styles.logo}>
                    <span className={styles.logoIcon}>S</span>
                    SENTINEL
                </Link>

                <div className={styles.navLinks}>
                    <a href="#features">Features</a>
                    <a href="#platform">Platform</a>
                </div>

                <div className={styles.navActions}>
                    <Link href="/login" className={styles.login}>
                        Log in
                    </Link>
                    <Link href="/register" className={styles.navButton}>
                        Get started <span>↗</span>
                    </Link>
                </div>
            </nav>

            <section className={styles.hero}>
                <div className={styles.heroContent}>
                    <div className={styles.eyebrow}>
                        <span className={styles.statusDot} />
                        APPLICATION OBSERVABILITY PLATFORM
                    </div>

                    <h1>
                        Understand your
                        <br />
                        systems. <span>Find clarity.</span>
                    </h1>

                    <p className={styles.heroDescription}>
                        Monitor application health, investigate errors and
                        understand performance — all from one unified platform.
                    </p>

                    <div className={styles.heroActions}>
                        <Link href="/register" className={styles.primaryButton}>
                            Start monitoring <span>→</span>
                        </Link>

                        <a href="#features" className={styles.secondaryButton}>
                            Explore platform
                        </a>
                    </div>

                    <div className={styles.heroFootnote}>
                        BUILT FOR DEVELOPERS · LOGS · METRICS · TRACES
                    </div>
                </div>

                <div className={styles.preview} id="platform">
                    <div className={styles.previewHeader}>
                        <div className={styles.windowControls}>
                            <span />
                            <span />
                            <span />
                        </div>
                        <span>sentinel / overview</span>
                        <span className={styles.liveBadge}>
                            <span /> LIVE
                        </span>
                    </div>

                    <div className={styles.previewBody}>
                        <aside className={styles.sidebar}>
                            <div className={styles.sideLogo}>S</div>
                            <div className={styles.sideActive}>▦</div>
                            <div>◷</div>
                            <div>⌁</div>
                            <div>◎</div>
                        </aside>

                        <div className={styles.dashboard}>
                            <div className={styles.dashTop}>
                                <div>
                                    <span>OVERVIEW</span>
                                    <h3>Application health</h3>
                                </div>
                                <span className={styles.period}>Last 24 hours⌄</span>
                            </div>

                            <div className={styles.stats}>
                                <div>
                                    <span>REQUESTS</span>
                                    <strong>24.8K</strong>
                                    <small>↗ 12.4%</small>
                                </div>
                                <div>
                                    <span>ERROR RATE</span>
                                    <strong>0.42%</strong>
                                    <small>↘ 2.1%</small>
                                </div>
                                <div>
                                    <span>AVG. LATENCY</span>
                                    <strong>128ms</strong>
                                    <small>↘ 8.3%</small>
                                </div>
                            </div>

                            <div className={styles.chartCard}>
                                <div className={styles.chartHeading}>
                                    <span>REQUEST VOLUME</span>
                                    <span>LAST 24 HOURS</span>
                                </div>

                                <div className={styles.chart}>
                                    <div className={styles.gridLine} />
                                    <div className={styles.gridLine} />
                                    <div className={styles.gridLine} />
                                    <svg
                                        viewBox="0 0 600 150"
                                        preserveAspectRatio="none"
                                    >
                                        <defs>
                                            <linearGradient
                                                id="area"
                                                x1="0"
                                                x2="0"
                                                y1="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="0%"
                                                    stopColor="#8b5cf6"
                                                    stopOpacity=".3"
                                                />
                                                <stop
                                                    offset="100%"
                                                    stopColor="#8b5cf6"
                                                    stopOpacity="0"
                                                />
                                            </linearGradient>
                                        </defs>
                                        <path
                                            d="M0 115 L40 100 L80 108 L120 75 L160 90 L200 55 L240 70 L280 40 L320 58 L360 28 L400 50 L440 35 L480 60 L520 20 L560 35 L600 10 L600 150 L0 150 Z"
                                            fill="url(#area)"
                                        />
                                        <path
                                            d="M0 115 L40 100 L80 108 L120 75 L160 90 L200 55 L240 70 L280 40 L320 58 L360 28 L400 50 L440 35 L480 60 L520 20 L560 35 L600 10"
                                            fill="none"
                                            stroke="#a78bfa"
                                            strokeWidth="2.5"
                                        />
                                    </svg>
                                </div>
                                <div className={styles.chartLabels}>
                                    <span>00:00</span>
                                    <span>06:00</span>
                                    <span>12:00</span>
                                    <span>18:00</span>
                                    <span>24:00</span>
                                </div>
                            </div>

                            <div className={styles.bottomCards}>
                                <div>
                                    <span>LOGS PROCESSED</span>
                                    <strong>18,492</strong>
                                    <small>All services operational</small>
                                </div>
                                <div>
                                    <span>ACTIVE SERVICES</span>
                                    <strong>08</strong>
                                    <small>Monitoring enabled</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className={styles.features} id="features">
                <div className={styles.sectionHeading}>
                    <span>ONE PLATFORM. COMPLETE VISIBILITY.</span>
                    <h2>Everything connected.</h2>
                    <p>
                        The signals you need to understand what's happening
                        inside your applications.
                    </p>
                </div>

                <div className={styles.featureGrid}>
                    {features.map((feature) => (
                        <article className={styles.featureCard} key={feature.number}>
                            <div className={styles.featureTop}>
                                <span>{feature.number}</span>
                                <span className={styles.featureIcon}>
                                    {feature.icon}
                                </span>
                            </div>
                            <h3>{feature.title}</h3>
                            <p>{feature.description}</p>
                            <span className={styles.featureArrow}>↗</span>
                        </article>
                    ))}
                </div>
            </section>

            <section className={styles.bottomCta}>
                <div>
                    <span>TAKE CONTROL OF YOUR APPLICATIONS</span>
                    <h2>See the bigger picture.</h2>
                </div>
                <Link href="/register" className={styles.primaryButton}>
                    Get started <span>→</span>
                </Link>
            </section>

            <footer className={styles.footer}>
                <Link href="/" className={styles.logo}>
                    <span className={styles.logoIcon}>S</span>
                    SENTINEL
                </Link>
                <span>Application observability, made clearer.</span>
                <span>© 2026 Sentinel</span>
            </footer>
        </main>
    );
}