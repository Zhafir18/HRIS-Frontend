import { create } from "zustand";
import api from "../api/axios";
import { errorMessage } from "./TaskStore";

const useAdminStore = create((set) => ({
  userOptions: [], // every active user, for pickers
  userOptionsError: "",
  roles: [],
  departments: [],
  offices: [],
  loading: false,

  fetchUserOptions: async () => {
    set({ userOptionsError: "" });
    try {
      const res = await api.get("/users/options");
      set({ userOptions: res.data.data || [] });
    } catch (err) {
      set({ userOptionsError: errorMessage(err) });
    }
  },

  createUser: async (userData) => {
    const res = await api.post("/users", userData);
    const result = res.data.data || res.data;
    return result;
  },

  updateUser: async (id, userData) => {
    const res = await api.put(`/users/${id}`, userData);
    const result = res.data.data || res.data;
    return result;
  },

  deleteUser: async (id) => {
    await api.delete(`/users/${id}`);
  },

  fetchRoles: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/roles", { params: { limit: 100 } }); // all of them, for pickers
      set({ roles: res.data.data || res.data });
    } finally {
      set({ loading: false });
    }
  },

  createRole: async (roleData) => {
    const res = await api.post("/roles", roleData);
    const result = res.data.data || res.data;
    return result;
  },

  updateRole: async (id, roleData) => {
    const res = await api.put(`/roles/${id}`, roleData);
    const result = res.data.data || res.data;
    return result;
  },

  deleteRole: async (id) => {
    await api.delete(`/roles/${id}`);
  },

  fetchDepartments: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/departments");
      set({ departments: res.data.data || res.data });
    } finally {
      set({ loading: false });
    }
  },

  createDepartment: async (data) => {
    const res = await api.post("/departments", data);
    return res.data;
  },

  updateDepartment: async (id, data) => {
    const res = await api.put(`/departments/${id}`, data);
    return res.data;
  },

  deleteDepartment: async (id) => {
    await api.delete(`/departments/${id}`);
  },

  fetchOffices: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/offices");
      set({ offices: res.data.data || res.data });
    } finally {
      set({ loading: false });
    }
  },

  createOffice: async (data) => {
    const res = await api.post("/offices", data);
    return res.data;
  },

  updateOffice: async (id, data) => {
    const res = await api.put(`/offices/${id}`, data);
    return res.data;
  },

  deleteOffice: async (id) => {
    await api.delete(`/offices/${id}`);
  },
}));

export default useAdminStore;
