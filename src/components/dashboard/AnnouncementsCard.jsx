import { useCallback, useState } from "react";
import usePagedList from "../../api/usePagedList";
import AnnouncementList from "../announcements/AnnouncementList";
import { CardHeader } from "../ui/Card";
import Pagination from "../ui/Pagination";
import SidePanel from "../ui/SidePanel";

const LATEST = 3;
const PAGE_SIZE = 10;
const EMPTY_TEXT = "No announcements yet.";

function AllAnnouncements({ onClose }) {
  const list = usePagedList("/announcements", PAGE_SIZE);
  return (
    <SidePanel onClose={onClose} title="Announcements">
      <div className="-mx-5 -my-5">
        <AnnouncementList list={list} emptyText={EMPTY_TEXT} />
        <Pagination
          currentPage={list.page}
          totalItems={list.total}
          itemsPerPage={PAGE_SIZE}
          onPageChange={list.setPage}
        />
      </div>
    </SidePanel>
  );
}

export default function AnnouncementsCard() {
  const list = usePagedList("/announcements", LATEST);
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <section className="surface overflow-hidden">
      <CardHeader
        title="Announcements"
        action={
          list.items.length > 0 && (
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="shrink-0 text-sm font-medium text-brand-600 hover:underline"
            >
              Show all
            </button>
          )
        }
      />
      <AnnouncementList list={list} emptyText={EMPTY_TEXT} isShort />
      {isOpen && <AllAnnouncements onClose={close} />}
    </section>
  );
}
