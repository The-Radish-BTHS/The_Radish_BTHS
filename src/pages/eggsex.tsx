import { Divider, Flex, Heading, Text } from "@chakra-ui/react";
import Articard from "@components/cards/articard";
import Layout from "@components/layout/layout";
import MasonryLayout from "@components/masonry/masonry-layout";
import { useCanAccess } from "@hooks/useCanAccess";
import { trpc } from "@lib/trpc";
import { NextPage } from "next";
import Link from "@components/link";
import Button from "@components/button";

const Eggsex: NextPage = () => {
  const { canAccess } = useCanAccess();

  return (
    <Layout title="Eggsex">
      {canAccess("exec") ? (
        <>
          <Flex flexDir="column">
            <Heading textAlign="center" w="100%">Dashboard of execution</Heading>
            <Text textAlign="center" mb="2rem">
              The dashboard for executing many different functions
            </Text>
          </Flex>
          <Button mt="16" w="80" mx="auto">
            <Link href="/change-role">Change someone&apos;s role</Link>
          </Button>
        </>
      ) : (
        <Flex
          alignItems="center"
          justifyContent="center"
          flexDir="column"
          height="100%">
          <Heading>Shoo Normie!!</Heading>
          <Text>Submit articles please</Text>
        </Flex>
      )}
    </Layout>
  );
};

export default Eggsex;
