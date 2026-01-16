import { useEffect, useState } from "react";
import Switch from "react-switch";
import Modal from "../../components/molecules/Modal";
import Button from "../../components/atoms/Button";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  createUser,
  fetchUsers,
  updateUser,
} from "../../store/user/user.thunk";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import DataTable from "../../components/organisms/Table/DataTable";
import { useNavigate } from "react-router-dom";
import { STATUS_ACTION_TYPE } from "../../store/base.types";
import { MultiSelect } from "../../components/atoms/MultipleSelect";
import { InputLabel } from "../../components/atoms/InputLabel";
import DateTimePicker from "../../components/atoms/DateTimePicker";
import Select from "../../components/atoms/Select";
import { setUser } from "../../store/user/user.slice";
import { CreateOrUpdateUserRequest } from "../../api/generated";
import { Step } from "../../store/user/user.types";

export default function Users() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { users, pageNum, pageSize, totalPages, user } = useAppSelector(
    (state) => state.user,
  );
  const [open, setOpen] = useState(false);
  const [pageNumSelected, setPageNumSelected] = useState(1);
  const [pageSizeSelected, setPageSizeSelected] = useState(10);
  const [isShow, setIsShow] = useState(false);

  useEffect(() => {
    dispatch(
      fetchUsers({
        pageNum: pageNumSelected.toString(),
        pageSize: pageSizeSelected.toString(),
      }),
    );
  }, [pageNumSelected, pageSizeSelected]);

  useEffect(() => {
    dispatch(setUser({}));
  }, [open]);

  return (
    <div className="p-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-xl font-bold">Users</h1>
        <Button className="w-[5%]" onClick={() => setOpen(true)}>
          <FontAwesomeIcon icon={"add"} />
        </Button>
      </div>

      <DataTable
        data={users ?? []}
        rowKey="guid"
        columns={[
          { key: "fullName", header: "Name", width: "15%" },
          {
            key: "avatarUrl",
            header: "Avatar",
            align: "center",
            width: "10%",
            render: (u) => (
              <img
                className="w-20 h-20 rounded-full object-cover border"
                src={
                  u?.avatarUrl
                    ? `https://drive.google.com/thumbnail?id=${u?.avatarUrl}&sz=w500`
                    : "/assets/default_logo.jpg"
                }
              />
            ),
          },
          { key: "email", header: "Email", width: "15%" },
          {
            key: "userName",
            header: "User Name",
            align: "center",
            width: "10%",
          },
          { key: "phone", header: "Phone", align: "center", width: "10%" },
          {
            key: "step",
            header: "Status",
            align: "center",
            render: (u) => (
              <>
                {u.step === Step.Confirmed && (
                  <span className="rounded-full bg-green-600 px-2 py-1 text-xs text-white font-semibold">
                    Active
                  </span>
                )}

                {u.step === Step.Waiting && (
                  <span className="rounded-full bg-red-600 px-2 py-1 text-xs text-white font-semibold">
                    Waiting
                  </span>
                )}
              </>
            ),
          },
          {
            key: "dateCreated",
            header: "Created At",
            align: "left",
            render: (u) => new Date(u.dateCreated ?? "").toLocaleDateString(),
          },
          { key: "region", header: "Region", align: "center" },
        ]}
        actions={(u) => (
          <div className="flex justify-center gap-4 items-stretch">
            <Button
              className="w-full bg-green-600 hover:bg-green-400"
              onClick={() =>
                navigate(
                  `/user-detail/${u.guid}?type=${STATUS_ACTION_TYPE.EDIT}`,
                  { replace: true },
                )
              }
            >
              <FontAwesomeIcon icon={"edit"} />
            </Button>
            <Button
              className="w-full bg-blue-600 hover:bg-blue-400"
              onClick={() =>
                navigate(
                  `/user-detail/${u.guid}?type=${STATUS_ACTION_TYPE.VIEW}`,
                )
              }
            >
              <FontAwesomeIcon icon={"eye"} />
            </Button>
            <Button
              className="w-full bg-red-600 hover:bg-red-400"
              onClick={() => console.log(u.guid ?? "")}
            >
              <FontAwesomeIcon icon={"trash"} />
            </Button>
            <Button className="w-full bg-yellow-600 hover:bg-yellow-400">
              <FontAwesomeIcon icon={"lock"} />
            </Button>
          </div>
        )}
        totalPages={totalPages}
        pageNum={pageNum}
        pageSize={pageSize}
        onChangePageNum={(p) => setPageNumSelected(p)}
        onChangePageSize={(p) => setPageSizeSelected(p)}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        closeOnOverlayClick={false}
        childrenTitle={
          <div className="flex items-start justify-between border-b px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Create New User
              </h2>
              <p className="text-sm text-gray-500">
                Fill in the information below to create a user account
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <FontAwesomeIcon icon={"x"} />
            </button>
          </div>
        }
        childrenBody={
          <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl">
            <div className="px-6 py-6 space-y-6">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <img
                    src="/assets/default_logo.jpg"
                    className="h-24 w-24 rounded-full border object-cover"
                  />
                  <label className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700">
                    <FontAwesomeIcon icon={"pen"} />
                    <input type="file" hidden accept="image/*" />
                  </label>
                </div>
                <div className="text-sm text-gray-500">
                  Upload avatar (JPG, PNG, max 2MB)
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-gray-700 uppercase">
                  <FontAwesomeIcon icon={"user"} /> Basic Information
                </h3>

                <div className="w-full flex flex-row gap-3 mb-3">
                  <InputLabel
                    label="First name"
                    placeholder="First name"
                    value={user?.firstName ?? ""}
                    onChange={async (e) =>
                      await dispatch(
                        setUser({ ...user, firstName: e.target.value }),
                      )
                    }
                  />

                  <InputLabel
                    label="Middle name"
                    placeholder="Middle name"
                    value={user?.middleName ?? ""}
                    onChange={async (e) =>
                      await dispatch(
                        setUser({
                          ...user,
                          middleName: e.target.value,
                        }),
                      )
                    }
                  />

                  <InputLabel
                    label="Last name"
                    placeholder="Last name"
                    value={user?.lastName ?? ""}
                    onChange={async (e) =>
                      await dispatch(
                        setUser({
                          ...user,
                          lastName: e.target.value,
                        }),
                      )
                    }
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputLabel
                    label="Username"
                    placeholder="Username"
                    value={user?.userName ?? ""}
                    onChange={async (e) =>
                      await dispatch(
                        setUser({
                          ...user,
                          userName: e.target.value,
                        }),
                      )
                    }
                  />

                  <InputLabel
                    label="Email"
                    placeholder="Email"
                    value={user?.email ?? ""}
                    onChange={async (e) =>
                      await dispatch(
                        setUser({
                          ...user,
                          email: e.target.value,
                        }),
                      )
                    }
                  />

                  <div className="flex flex-row gap-2">
                    <InputLabel
                      className="w-[50px]"
                      label="Code"
                      placeholder="+84"
                      value={user?.phoneCode ?? ""}
                      onChange={async (e) =>
                        await dispatch(
                          setUser({
                            ...user,
                            phoneCode: e.target.value,
                          }),
                        )
                      }
                    />

                    <InputLabel
                      className="w-full"
                      label="Phone"
                      placeholder="Phone"
                      value={user?.phone ?? ""}
                      onChange={async (e) =>
                        await dispatch(
                          setUser({
                            ...user,
                            phone: e.target.value,
                          }),
                        )
                      }
                    />
                  </div>

                  <div className="flex flex-col justify-between">
                    <label className="text-xs font-medium text-gray-500">
                      Country
                    </label>
                    <Select
                      className="text-sm"
                      options={[
                        { value: "VN", label: "Viet Nam" },
                        { value: "US", label: "United States" },
                        { value: "JP", label: "Japan" },
                        { value: "PH", label: "Philipines" },
                      ]}
                      value={user?.region ?? "VN"}
                      onChange={async (e) => {
                        debugger;
                        await dispatch(
                          setUser({ ...user, region: e.target.value }),
                        );
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-gray-700 uppercase">
                  <FontAwesomeIcon icon={"sliders"} /> Config
                </h3>

                <div>
                  <div className="overflow-hidden rounded-lg border bg-white">
                    <div className="divide-y">
                      <div className="grid grid-cols-3 gap-4 px-4 py-3">
                        <dt className="flex self-center text-sm font-medium text-gray-500">
                          Change Password ?
                        </dt>
                        <dd className="flex items-center col-span-2">
                          <Switch
                            width={48}
                            height={20}
                            onColor="#567ff1"
                            onHandleColor="#1d4ed8"
                            handleDiameter={30}
                            uncheckedIcon={false}
                            checkedIcon={false}
                            boxShadow="0px 1px 5px rgba(0, 0, 0, 0.6)"
                            activeBoxShadow="0px 0px 1px 10px rgba(0, 0, 0, 0.2)"
                            checked={user?.isRequiredChangePassword ?? false}
                            onChange={async (e) => {
                              await dispatch(
                                setUser({
                                  ...user,
                                  isRequiredChangePassword: e,
                                }),
                              );
                            }}
                          />
                        </dd>
                      </div>

                      <div className="grid grid-cols-3 gap-4 px-4 py-3">
                        <dt className="flex self-center text-sm font-medium text-gray-500">
                          Password
                        </dt>
                        <dd className="flex items-center col-span-2 gap-2">
                          <InputLabel
                            className="w-full"
                            disabled={user?.isRequiredChangePassword}
                            type={isShow ? "text" : "password"}
                            placeholder="Password"
                            value={user?.password ?? ""}
                            onChange={async (e) =>
                              await dispatch(
                                setUser({
                                  ...user,
                                  password: e.target.value,
                                }),
                              )
                            }
                          />

                          <Button
                            className="px-2"
                            disabled={user?.isRequiredChangePassword}
                            onClick={() => setIsShow(!isShow)}
                          >
                            Show
                          </Button>
                        </dd>
                      </div>

                      <div className="grid grid-cols-3 gap-4 px-4 py-3">
                        <dt className="flex self-center text-sm font-medium text-gray-500">
                          Password Expired ?
                        </dt>
                        <dd className="flex items-center col-span-2">
                          <Switch
                            width={48}
                            height={20}
                            onColor="#567ff1"
                            onHandleColor="#1d4ed8"
                            handleDiameter={30}
                            uncheckedIcon={false}
                            checkedIcon={false}
                            boxShadow="0px 1px 5px rgba(0, 0, 0, 0.6)"
                            activeBoxShadow="0px 0px 1px 10px rgba(0, 0, 0, 0.2)"
                            checked={user?.isPasswordExpired ?? false}
                            onChange={async (e) => {
                              await dispatch(
                                setUser({
                                  ...user,
                                  isPasswordExpired: e,
                                }),
                              );
                            }}
                          />
                        </dd>
                      </div>

                      <div className="grid grid-cols-3 gap-4 px-4 py-3">
                        <dt className="flex self-center text-sm font-medium text-gray-500">
                          Date Expired ?
                        </dt>
                        <dd className="flex items-center col-span-2">
                          <DateTimePicker
                            disabled={!user?.isPasswordExpired}
                            value={user?.expirationDate}
                            onChange={async (date) => {
                              await dispatch(
                                setUser({ ...user, expirationDate: date }),
                              );
                            }}
                          />
                        </dd>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-gray-700 uppercase">
                  <FontAwesomeIcon icon={"gears"} /> Access Control
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Roles
                    </label>
                    <MultiSelect
                      placeholder="Select roles"
                      options={[]}
                      value={[]}
                      onChange={function (values: string[]): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Permissions
                    </label>
                    <MultiSelect
                      placeholder="Select permissions"
                      options={[]}
                      value={[]}
                      onChange={function (values: string[]): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Services
                    </label>
                    <MultiSelect
                      placeholder="Select services"
                      options={[]}
                      value={[]}
                      onChange={function (values: string[]): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t px-6 py-4 bg-gray-50">
              <Button
                onClick={() => setOpen(false)}
                className="px-4 bg-gray-400 hover:bg-gray-200"
              >
                <FontAwesomeIcon icon={"x"} />
              </Button>
              <Button
                className="px-4 bg-blue-600 text-white hover:bg-blue-700"
                onClick={async () => {
                  await dispatch(
                    createUser({
                      ...user,
                      password: !user?.isPasswordExpired
                        ? "123456"
                        : user.password,
                      locked: "",
                      region: !user?.region ? "VN" : user?.region,
                      attemptLogin: 0,
                      permissions: [],
                      services: [],
                      roles: [],
                    }),
                  );
                }}
              >
                <FontAwesomeIcon icon={"user-plus"} />
              </Button>
            </div>
          </div>
        }
      />
    </div>
  );
}
