import { useState } from "react";

function generatePassword(length = 12): string {
    const chars =
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*";

    const values = crypto.getRandomValues(new Uint32Array(length));

    return Array.from(values)
        .map(value => chars[value % chars.length])
        .join("");
}

export default function NewUser() {
    const [idRandom] = useState(() => crypto.randomUUID());
    const [passRandom] = useState(() => generatePassword());

    const userName: string | null = "Demo";

    const handleCopy = async (value: string) => {
        await navigator.clipboard.writeText(value);
    };

    return (
        <div className="container py-4">
            <div className="card border-0 shadow-sm rounded-4" style={{ maxWidth: 650 }}>
                <div className="card-header bg-white px-4 py-3">
                    <div className="d-flex align-items-center gap-3">
                        <div
                            className="bg-primary bg-opacity-10 text-primary rounded-3 d-flex align-items-center justify-content-center"
                            style={{ width: 48, height: 48 }}
                        >
                            <i className="bi bi-person-plus fs-4"></i>
                        </div>
                        <div>
                            <h5 className="mb-1 fw-semibold">User Information</h5>
                            <p className="text-muted small mb-0">
                                View user details and identification
                            </p>
                        </div>
                    </div>
                </div>

                <div className="card-body p-4">
                    {/* User ID */}
                    <label className="form-label small fw-semibold text-secondary">
                        USER ID
                    </label>
                    <div className="input-group mb-2">
                        <input
                            className="form-control bg-light font-monospace"
                            value={idRandom}
                            readOnly
                        />
                        <button
                            className="btn btn-outline-secondary"
                            onClick={() => handleCopy(idRandom)}
                            type="button"
                        >
                            <i className="bi bi-clipboard me-1"></i>Copy
                        </button>
                    </div>
                    <div className="form-text mb-4">
                        Unique identifier assigned to this user.
                    </div>

                    {/* Username */}
                    <label className="form-label small fw-semibold text-secondary">
                        USERNAME
                    </label>
                    <input
                        className="form-control mb-4"
                        value={userName ?? ""}
                        readOnly
                    />

                    {/* Password */}
                    <label className="form-label small fw-semibold text-secondary">
                        PASSWORD
                    </label>
                    <div className="input-group">
                        <input
                            className="form-control font-monospace"
                            value={passRandom}
                            readOnly
                        />
                        <button
                            className="btn btn-outline-secondary"
                            onClick={() => handleCopy(passRandom)}
                            type="button"
                        >
                            <i className="bi bi-clipboard me-1"></i>Copy
                        </button>
                    </div>
                </div>

                <div className="card-footer bg-light border-0 px-4 py-3">
                    <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-shield-check text-success"></i>
                        <span className="small text-muted">
                            User identification details
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}