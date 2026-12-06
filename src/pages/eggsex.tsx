import { Divider, Flex, Heading, Text, Accordion, Select, Checkbox } from "@chakra-ui/react";
import Articard from "@components/cards/articard";
import Layout from "@components/layout/layout";
import MasonryLayout from "@components/masonry/masonry-layout";
import { trpc } from "@lib/trpc";
import { NextPage } from "next";
import Collapse from "@components/collapse";
import RequiredUserWrapper from "@components/required-user-wrapper";
import { useState } from "react";
import { Person, User, UserPermission } from "@prisma/client";

const Eggsex: NextPage = () => {
  const usersQuery = trpc.user.getAll.useQuery();
  const users = usersQuery.data || [];

  const [data, setData] = useState<{
    userId?: string;
    currentRole?: string;
    newRole?: string;
    currentisExec?: boolean;
    newisExec?: boolean;
  }>();

  const [personId, setPersonId] = useState<string>();

  const { data: user, refetch: getUser } = trpc.user.getById.useQuery({id: (data?.userId ?? "")}, {enabled: false});
  const { data: person, refetch: getPerson } = trpc.person.getById.useQuery({id: (personId ?? "")}, {enabled: false});

  const [permission, setPermission] = useState<UserPermission>(UserPermission.NORMIE);
  const [isExec, setisExec] = useState<boolean>(false);

  return (
    <Layout title="Eggsex">
      <RequiredUserWrapper roleNeeded="exec">
        <Flex flexDir="column">
          <Heading textAlign="center" w="100%">Dashboard of execution</Heading>
          <Text textAlign="center" mb="2rem">
            The dashboard for executing many different functions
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
                onChange={(e) => {
                  const new_data = JSON.parse(e.target.value);
                  setData({
                    ...data,
                    userId: new_data.id,
                    currentRole: new_data.role,
                    currentisExec: new_data.isExec,
                  });
                  getUser();
                  if ((user !== undefined) && (user !== null))
                  {
                    setPersonId(user.personId);
                    getPerson();
                    if ((person !== undefined) && (person !== null))
                    {
                      setPermission(user.permission);
                      setisExec(person.isExec);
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
                  .map((user, i) => (
                    <option
                      value={JSON.stringify({
                        id: user.id,
                        role: user.permission,
                        isExec: user.person.isExec,
                      })}
                      key={i}>
                      {user.name} - {user.email}
                    </option>
                  ))}
              </Select>
            </Flex>
            <Flex
              alignItems="center"
              gap="1rem"
              mt="1rem"
              w="30rem"
              justifyContent="space-between">
              <Text>Roles: </Text>
              <Select
                value={permission}
                variant="flushed"
                borderColor="black"
                w="15rem"
                onChange={(e) => setData({ ...data, newRole: e.target.value })}>
                <option value={UserPermission.NORMIE}>Normie (lame)</option>
                <option value={UserPermission.ARTIST}>Graphics Team</option>
                <option value={UserPermission.EDITOR}>Editing Team</option>
                <option value={UserPermission.TEAMS_MEMBER}>Both Teams</option>
                <option value={UserPermission.EXEC}>Executive</option>
              </Select>
              <Checkbox isChecked={isExec} onChange={(e) => setisExec(e.target.checked)}>
                Shows as executive
              </Checkbox>
            </Flex>
          </Collapse>
        </Accordion>
      </RequiredUserWrapper>
    </Layout>
  );
};

export default Eggsex;
