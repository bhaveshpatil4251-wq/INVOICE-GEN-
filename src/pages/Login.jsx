import { auth } from "@/lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

export default function Login() {
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      console.log("Logged in:", result.user);
      alert("Logged in successfully!");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Login</h1>

      <button
        onClick={handleGoogleLogin}
        style={{
          padding: "10px 20px",
          marginTop: "20px",
          border: "1px solid #000",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Login with Google
      </button>
    </div>
  );
}
