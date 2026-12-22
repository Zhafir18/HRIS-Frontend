import { useState, useEffect } from "react";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { SelectField, TextField } from "../components/ui/Field";
import useAuthStore from "../store/AuthStore";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import AuthShell, { FormError } from "../components/layouts/AuthShell";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [roleId, setRoleId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rolesRes, departmentsRes] = await Promise.all([
          api.get("/roles/dropdown"),
          api.get("/departments"),
        ]);

        // Handle both wrapped response and direct array
        const rolesData = rolesRes.data.data || rolesRes.data;
        const departmentsData = departmentsRes.data.data || departmentsRes.data;

        setRoles(rolesData || []);
        setDepartments(departmentsData || []);
      } catch (err) {
        console.error("Failed to fetch roles or departments", err);
      }
    };
    fetchData();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!username || !email || !password || !confirmPassword) {
      setError("Username, email, and password are required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      await register(
        username,
        email,
        password,
        roleId || null,
        departmentId || null,
      );
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again later.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Fill in your details to join the workspace."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/" className="font-medium text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleRegister} className="space-y-4">
        <FormError>{error}</FormError>

        <TextField
          id="username"
          label="Username"
          placeholder="johndoe"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <TextField
          id="email"
          label="Work email"
          type="email"
          placeholder="name@company.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <SelectField
            id="role"
            label="Role"
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
          >
            <option value="">Select role</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </SelectField>

          <SelectField
            id="department"
            label="Department"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
          >
            <option value="">Select department</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </SelectField>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <TextField
            id="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <TextField
            id="confirm-password"
            label="Confirm password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-ink-600">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={() => setShowPassword((value) => !value)}
            className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
          />
          Show passwords
        </label>

        <Button type="submit" loading={isLoading} className="w-full py-2.5">
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
