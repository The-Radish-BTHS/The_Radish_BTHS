import {
  Divider,
  Flex,
  Heading,
  Text,
  Accordion,
  Select,
  Checkbox,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useToast,
  Input
} from "@chakra-ui/react";
import Layout from "@components/layout/layout";
import { trpc } from "@lib/trpc";
import { NextPage } from "next";
import Collapse from "@components/collapse";
import RequiredUserWrapper from "@components/required-user-wrapper";
import { useState } from "react";
import { Person, User, UserPermission } from "@prisma/client";
import Button from "@components/button";
import { UnderlineExtension } from "remirror/extensions";

const Eggsex: NextPage = () => {
  const usersQuery = trpc.user.getAll.useQuery();
  const users = usersQuery.data || [];
  const utils = trpc.useUtils(); //good naming conventions be damned I guess
  const toast = useToast();
  const changeIsExec = trpc.person.changeisExec.useMutation({
    onError(err) {
      toast({
        title: `User isExec change errror ${err.data?.httpStatus}: ${err.message}`,
        status: "error",
        duration: 4000,
        position: "bottom-right",
        isClosable: true,
      });
    },
    onSuccess() {
      toast({
        title: "isExec changed successfully!",
        status: "success",
        duration: 4000,
        position: "bottom-right",
        isClosable: true,
      });
    },
  });
  const changePosition = trpc.person.changePosition.useMutation({
    onError(err) {
      toast({
        title: `Position change errror ${err.data?.httpStatus}: ${err.message}`,
        status: "error",
        duration: 4000,
        position: "bottom-right",
        isClosable: true,
      });
    },
    onSuccess() {
      toast({
        title: "Position changed successfully!",
        status: "success",
        duration: 4000,
        position: "bottom-right",
        isClosable: true,
      });
    },
  });
  const changePermission = trpc.user.changePermission.useMutation({
    onError(err) {
      toast({
        title: `User Change Role errror ${err.data?.httpStatus}: ${err.message}`,
        status: "error",
        duration: 4000,
        position: "bottom-right",
        isClosable: true,
      });
    },
    onSuccess() {
      toast({
        title: "Role changed successfully!",
        status: "success",
        duration: 4000,
        position: "bottom-right",
        isClosable: true,
      });
    },
  });
  //Called this because I don't want to rename the variable called deleteUser and I forgot that the backend function is called deleteAccount and not deleteUser
  const deleteAccount = trpc.user.deleteAccount.useMutation({
    onError(err) {
      toast({
        title: `User Deletion errror ${err.data?.httpStatus}: ${err.message}`,
        status: "error",
        duration: 4000,
        position: "bottom-right",
        isClosable: true,
      });
    },
    onSuccess() {
      toast({
        title: "User deleted successfully!",
        status: "success",
        duration: 4000,
        position: "bottom-right",
        isClosable: true,
      });
    },
  });

  const [data, setData] = useState<{
    userId?: string;
    personId?: string;
    currentRole?: string;
    newRole?: string;
    currentisExec?: boolean;
    newisExec?: boolean;
    currentPosition?: string;
    newPosition?: string;
  }>();

  const [permission, setPermission] = useState<UserPermission>(UserPermission.NORMIE); //state of permission detector
  const [isExec, setisExec] = useState<boolean>(false); //state of checkbox
  const [position, setPosition] = useState<string>("N/A"); //state of position text box

  const [deleteUser, setDeleteUser] = useState<boolean>(false); //true if button to delete the current user is pressed

  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <Layout title="Eggsex">
      <RequiredUserWrapper roleNeeded="exec">
        {/*ModalOverlay for Confirmation so people don't do changes they don't want to undo*/}
        <Modal isOpen={isOpen} onClose={onClose}>
          <ModalOverlay/>
          <ModalContent>
            <ModalHeader>Confirm change?</ModalHeader>
            <ModalCloseButton/>

            <ModalBody>
              <Text>{deleteUser ? <Text fontSize="2x1" fontWeight="bold">You are deleting this user!!!</Text> : "You are changing"}</Text> {/*Don't question why there is two Text tags*/}
              <Text>{data?.currentRole ?? "ERROR"} --&gt; {data?.newRole ?? "No change"}</Text>
              <Text>{data?.currentisExec ?? "ERROR" ? "exec stamp" : "no exec stamp"} --&gt; {data?.newisExec ?? "No change"  ? "exec stamp" : "no exec stamp"}</Text>
              <Text>{data?.currentPosition ?? "ERROR"} --&gt; {data?.newPosition ?? "No change"}</Text>
            </ModalBody>

            <ModalFooter>
              <Button onClick={() => {
                console.log(data);

                if ((data?.userId !== undefined) && deleteUser)
                {
                  deleteAccount.mutate({id: data?.userId});
                  onClose();
                  return;
                }

                if (!(data?.userId && ((data?.newRole !== data?.currentRole) || (data?.newisExec !== data?.currentisExec) || (data?.newPosition as string !== data?.currentPosition)))) return;

                if ((data?.newRole !== data?.currentRole) && (data?.newRole !== undefined))
                {
                  changePermission.mutate({
                    userId: data?.userId,
                    permission: data.newRole as
                      | "NORMIE"
                      | "EDITOR"
                      | "ARTIST"
                      | "TEAMS_MEMBER"
                      | "EXEC",
                  });
                }
                if ((data?.currentisExec !== data?.newisExec) && (data?.newisExec !== undefined))
                {
                  changeIsExec.mutate({
                    id: data?.personId as string,
                    isExec: data?.newisExec as boolean,
                  });
                }
                if ((data?.currentPosition !== data?.newPosition) && (data?.newPosition !== undefined))
                {
                  changePosition.mutate({
                    id: data?.personId as string,
                    position: data?.newPosition as string,
                  });
                }
                onClose();
              }}>
                {deleteUser ? "Confirm deletion" : "Confirm changes" /*Should I have put the Confirm part outside of this?*/}
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
        <Flex flexDir="column">
          <Heading textAlign="center" w="100%">Dashboard of execution</Heading>
          <Text textAlign="center" mb="2rem">
            The dashboard for executing peopl-I mean functions
          </Text>
        </Flex>
        <Accordion defaultIndex={[0]} allowMultiple>
          <Collapse title="Person Editor">
            <Flex
              alignItems="center"
              gap="1rem"
              w="30rem"
              justifyContent="space-between">
              <Text>User to change: </Text>
              <Select
                placeholder="Choose a User"
                variant="flushed"
                borderColor="black"
                w="15rem"
                onChange={async (e) => {
                  const new_data = JSON.parse(e.target.value);
                  setData(prev => ({
                    ...prev,
                    userId: new_data.id,
                    currentRole: new_data.role,
                  }));
                  const user = await utils.user.getById.fetch({id: new_data.id,});

                  //typescript doesn't want null references i guess
                  if ((user !== undefined) && (user !== null))
                  {
                    const person = await utils.person.getById.fetch({id: user.personId,});
                    if ((person !== undefined) && (person !== null))
                    {
                      setPermission(user.permission);
                      setisExec(person.isExec);
                      setData(prev => ({...prev, currentisExec: person.isExec, currentPosition: person.position, personId: user.personId}));
                      setPosition(person.position);
                    }
                  }
                }}>
                {users
                  .sort(function (a, b) {
                    const keyA = a.name ?? "";
                    const keyB = b.name ?? "";
                    if (keyA < keyB) return -1;
                    if (keyA > keyB) return 1;
                    return 0;
                  })
                  .map((user_i, i) => (
                    <option
                      value={JSON.stringify({
                        id: user_i.id,
                        role: user_i.permission,
                      })}
                      key={i}>
                      {user_i.name} - {user_i.email}
                    </option>
                  ))}
              </Select>
            </Flex>
            <Flex
              alignItems="left"
              gap="1rem"
              mt="1rem"
              justifyContent="left">
              <Text>Permission: </Text>
              <Select
                value={permission}
                variant="flushed"
                borderColor="black"
                w="15rem"
                onChange={(e) => {setData({ ...data, newRole: e.target.value}); setPermission(e.target.value as UserPermission);}}>
                <option value={UserPermission.NORMIE}>Normie (lame)</option>
                <option value={UserPermission.ARTIST}>Graphics Team</option>
                <option value={UserPermission.EDITOR}>Editing Team</option>
                <option value={UserPermission.TEAMS_MEMBER}>Both Teams</option>
                <option value={UserPermission.EXEC}>Executive</option>
              </Select>
              <Checkbox
                isChecked={isExec} onChange={(e) => {setData({...data, newisExec: e.target.checked}); setisExec(e.target.checked);}}
                sx={{
                  ".chakra-checkbox__control": {
                    backgroundColor: "white !important",
                    borderColor: "black !important",
                    color: "black !important",
                  }
                }}>
                Shows as executive
              </Checkbox>
              <Text>Position:</Text>
              <Input
                value={position}
                variant="outline"
                size="md"
                onChange={(e) => {setData({...data, newPosition: e.target.value}); setPosition(e.target.value);}}
              />
              <Button
                width="20rem"
                onClick={() => onOpen()}
                disabled={!((data?.userId !== undefined) && ((permission !== data?.currentRole) || (isExec !== data?.currentisExec) || (position as string !== data?.currentPosition)))}>
                Save info
              </Button>
            </Flex>
            <Flex
              alignItems="center"
              gap="1rem"
              mt="1rem"
              w="40rem"
              justifyContent="space-between">
                <Text>
                  Permissions determine what dashboards the person can access. <br />
                  Shows as executive dictates whether or not the person has the executive stamp next to their name on the people page. <br />
                  Position is the position that is actually shown on the people page.
                </Text>
                <Button width="20rem" onClick={() => {setDeleteUser(true); onOpen();}} disabled={data?.userId !== undefined}>
                  Delete user
                </Button>
            </Flex>
          </Collapse>
        </Accordion>
      </RequiredUserWrapper>
    </Layout>
  );
};

export default Eggsex;
