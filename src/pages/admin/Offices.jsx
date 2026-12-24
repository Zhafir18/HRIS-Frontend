import { useEffect, useState } from "react";
import useAdminStore from "../../store/AdminStore";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Swal from "sweetalert2";
import Wrapper from "../../components/layouts/Wrapper";
import PageHeader from "../../components/ui/PageHeader";
import { TextField } from "../../components/ui/Field";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

export default function Offices() {
  const { offices, fetchOffices, createOffice, updateOffice, deleteOffice, loading } = useAdminStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedOffice, setSelectedOffice] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    latitude: "",
    longitude: "",
    radius: 100,
  });

  useEffect(() => {
    fetchOffices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openModal = (office = null) => {
    if (office) {
      setSelectedOffice(office);
      setFormData({
        name: office.name,
        latitude: office.latitude,
        longitude: office.longitude,
        radius: office.radius,
      });
    } else {
      setSelectedOffice(null);
      setFormData({ name: "", latitude: "", longitude: "", radius: 100 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        radius: parseInt(formData.radius),
      };

      if (selectedOffice) {
        await updateOffice(selectedOffice.id, payload);
      } else {
        await createOffice(payload);
      }
      fetchOffices();
      setIsModalOpen(false);
      Swal.fire({
        icon: "success",
        title: selectedOffice ? "Office updated" : "Office created",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Something went wrong",
        text: err.response?.data?.message || "Failed to save office",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete this office?",
      text: "This office location will be removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#565651",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await deleteOffice(id);
      fetchOffices();
      Swal.fire({
        icon: "success",
        title: "Office deleted",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: err.response?.data?.message || "Failed to delete office",
      });
    }
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Offices"
          description="Work locations and their attendance geofences."
        >
          <Button onClick={() => openModal()}>Add office</Button>
        </PageHeader>

        <TableWrapper>
          <THead>
            <TH>Name</TH>
            <TH>Coordinates</TH>
            <TH>Radius</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {offices.length > 0 ? (
              offices.map((office) => (
                <TR key={office.id}>
                  <TD className="font-medium text-ink-900">{office.name}</TD>
                  <TD className="font-mono text-xs text-ink-500">
                    {office.latitude}, {office.longitude}
                  </TD>
                  <TD className="tabular-nums">{office.radius} m</TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openModal(office)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(office.id)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={4} loading={loading}>No offices yet.</EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          isBusy={isSaving}
          title={selectedOffice ? "Edit office" : "Add office"}
          description="Attendance is only accepted inside this radius."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <TextField
              id="office-name"
              label="Office name"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />

            <div className="grid grid-cols-2 gap-3">
              <TextField
                id="latitude"
                label="Latitude"
                type="number"
                step="any"
                required
                value={formData.latitude}
                onChange={(e) =>
                  setFormData({ ...formData, latitude: e.target.value })
                }
              />
              <TextField
                id="longitude"
                label="Longitude"
                type="number"
                step="any"
                required
                value={formData.longitude}
                onChange={(e) =>
                  setFormData({ ...formData, longitude: e.target.value })
                }
              />
            </div>

            <TextField
              id="radius"
              label="Geofence radius (meters)"
              type="number"
              required
              hint="Employees must be within this distance to check in."
              value={formData.radius}
              onChange={(e) =>
                setFormData({ ...formData, radius: e.target.value })
              }
            />

            <div className="flex gap-2 pt-1">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isSaving} className="flex-1">
                {selectedOffice ? "Save changes" : "Create office"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Wrapper>
  );
}
