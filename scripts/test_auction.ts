import { ethers } from "ethers";

declare const web3Provider: ethers.providers.ExternalProvider;
declare const remix: {
  call(plugin: string, method: string, ...args: string[]): Promise<string>;
};

async function expectRevert(label: string, action: () => Promise<unknown>) {
  try {
    await action();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code: unknown }).code)
        : "";
    if (/revert|CALL_EXCEPTION|UNPREDICTABLE_GAS_LIMIT|VM Exception/i.test(`${code} ${message}`)) {
      console.log(`PASS: ${label} reverted as expected.`);
      return;
    }
    throw error;
  }
  throw new Error(`Test failed: ${label} did not revert.`);
}

async function main() {
  const provider = new ethers.providers.Web3Provider(web3Provider);
  const accounts = await provider.listAccounts();
  if (accounts.length < 6) {
    throw new Error("Select Remix VM; the tests need one owner and five other accounts.");
  }

  const owner = provider.getSigner(0);
  const ownerAddress = await owner.getAddress();
  const artifactPath = "browser/artifacts/Auction.json";
  const artifact = JSON.parse(await remix.call("fileManager", "getFile", artifactPath));
  if (!artifact.abi || !artifact.data?.bytecode?.object) {
    throw new Error(`Could not load compiled Auction artifact at ${artifactPath}. Compile Auction.sol first.`);
  }

  console.log(`Deploying Auction from account 0: ${ownerAddress}`);
  const factory = new ethers.ContractFactory(artifact.abi, artifact.data.bytecode.object, owner);
  const auction = await factory.deploy();
  await auction.deployed();
  console.log(`Auction deployed at ${auction.address}`);

  const beneficiary = await auction.beneficiary();
  if (beneficiary.toLowerCase() !== ownerAddress.toLowerCase()) {
    throw new Error(`Account 0 (${ownerAddress}) is not the auction beneficiary (${beneficiary}).`);
  }
  console.log("PASS: account 0 is the auction beneficiary.");

  for (let i = 1; i <= 4; i++) {
    const bidder = auction.connect(provider.getSigner(i));
    await (await bidder.register()).wait();
    console.log(`Registered bidder ${i}: ${accounts[i]}`);
  }

  await expectRevert(
    "a fifth bidder cannot register",
    () => auction.connect(provider.getSigner(5)).callStatic.register(),
  );
  await expectRevert(
    "an unregistered account cannot place a positive bid",
    () => auction.connect(provider.getSigner(5)).callStatic.bid(0, 1),
  );
  await expectRevert(
    "an item index outside 0..2 is rejected",
    () => auction.connect(provider.getSigner(1)).callStatic.bid(3, 1),
  );
  await expectRevert(
    "a bid exceeding the five-token allowance is rejected",
    () => auction.connect(provider.getSigner(1)).callStatic.bid(0, 6),
  );

  for (let i = 1; i <= 4; i++) {
    const bidder = auction.connect(provider.getSigner(i));
    for (let itemId = 0; itemId < 3; itemId++) {
      await (await bidder.bid(itemId, 1)).wait();
    }
    console.log(`Bidder ${i} placed one token on each item.`);
  }

  await expectRevert(
    "a bidder cannot reveal the winners",
    () => auction.connect(provider.getSigner(1)).callStatic.revealWinners(),
  );
  await expectRevert(
    "a bidder cannot spend more tokens than remain",
    () => auction.connect(provider.getSigner(1)).callStatic.bid(0, 3),
  );

  const firstBidder = auction.connect(provider.getSigner(1));
  await (await firstBidder.bid(0, 2)).wait();
  await expectRevert(
    "a bidder with no tokens cannot bid, even with a zero count",
    () => firstBidder.callStatic.bid(0, 0),
  );

  await (await auction.revealWinners()).wait();
  console.log("PASS: the owner revealed the winners.");
  const bidderAddresses = accounts.slice(1, 5).map((address) => address.toLowerCase());
  for (let itemId = 0; itemId < 3; itemId++) {
    const winner = await auction.winners(itemId);
    if (winner === ethers.constants.AddressZero || !bidderAddresses.includes(winner.toLowerCase())) {
      throw new Error(`Unexpected winner for item ${itemId}: ${winner}`);
    }
    console.log(`PASS: item ${itemId} winner is a registered bidder (${winner}).`);
  }

  console.log("Auction test completed successfully.");
}

main().catch((error) => {
  console.error(error);
  throw error;
});
