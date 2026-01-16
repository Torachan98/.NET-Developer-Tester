import Select from "../../atoms/Select";
import Pagination from "./Pagination";

type Column<T> = {
  key: keyof T | string;
  header: string;
  width?: string;
  align?: "left" | "center" | "right";
  render?: (row: T) => React.ReactNode;
};

type DataTableProps<T extends Record<string, any>> = {
  data: T[];
  columns: Column<T>[];
  rowKey?: keyof T;
  actions?: (row: T) => React.ReactNode;
  onChangePageNum: (pageNum: number) => void;
  onChangePageSize: (pageSize: number) => void;
  totalPages: number;
  pageNum: number;
  pageSize: number;
};

export default function DataTable<T extends Record<string, any>>({
  data,
  columns,
  rowKey,
  actions,
  onChangePageNum,
  onChangePageSize,
  totalPages,
  pageNum,
  pageSize,
}: DataTableProps<T>) {
  return (
    <div>
      <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
        <table className="w-full table-fixed border-collapse">
          <thead className="sticky top-0 bg-gray-50 text-sm font-semibold text-gray-600">
            <tr>
              <th className="w-[2%] px-4 py-3">#</th>
              {columns.map((col) => (
                <th
                  key={col.key.toString()}
                  className={`px-4 py-3 w-[${col.width}] ${
                    col.align === "center"
                      ? "text-center"
                      : col.align === "right"
                        ? "text-right"
                        : "text-left"
                  }`}
                >
                  {col.header}
                </th>
              ))}
              {actions && (
                <th className="px-4 py-3 text-center w-[15%]">Actions</th>
              )}
            </tr>
          </thead>

          <tbody className="text-sm text-gray-700">
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0) + 1}
                  className="py-10 text-center text-gray-400"
                >
                  No data available
                </td>
              </tr>
            )}

            {data.map((row, index) => (
              <tr
                key={rowKey ? String(row[rowKey]) : index}
                className="border-t hover:bg-gray-50 transition"
              >
                <td className="`px-4 py-3 text-center">{index + 1}</td>
                {columns.map((col) => (
                  <td
                    key={col.key.toString()}
                    className={`px-4 py-3 truncate ${
                      col.align === "center"
                        ? "text-center"
                        : col.align === "right"
                          ? "text-right"
                          : "text-left"
                    }`}
                  >
                    {col.render ? col.render(row) : row[col.key as keyof T]}
                  </td>
                ))}

                {actions && <td className="px-4 py-3">{actions(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full flex flex-row items-center justify-start gap-2">
          <Select
            value={pageSize}
            onChange={(v) => onChangePageSize(Number.parseInt(v.target.value))}
            options={[
              { value: 1, label: "1 item of page" },
              { value: 10, label: "10 items of page" },
              { value: 100, label: "100 items of page" },
              { value: 1000, label: "1000 items of page" },
              { value: 100000, label: "100000 items of page" },
            ]}
          />

          <span className="text-sm text-gray-500">
            Page {pageNum} of {totalPages}
          </span>
        </div>

        <Pagination
          pageNum={pageNum}
          totalPages={totalPages}
          onChange={(p) => onChangePageNum(p)}
        />
      </div>
    </div>
  );
}
