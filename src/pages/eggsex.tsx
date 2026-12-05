import { Divider, Flex, Heading, Text, Accordion, Select } from "@chakra-ui/react";
import Articard from "@components/cards/articard";
import Layout from "@components/layout/layout";
import MasonryLayout from "@components/masonry/masonry-layout";
import { trpc } from "@lib/trpc";
import { NextPage } from "next";
import Collapse from "@components/collapse";
import RequiredUserWrapper from "@components/required-user-wrapper";
import { useState } from "react";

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
          </Collapse>
        </Accordion>
      </RequiredUserWrapper>
    </Layout>
  );
};

export default Eggsex;
