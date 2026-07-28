<script lang="ts">
	import { onMount } from 'svelte'

	import Button from '../../../lib/components/basics/Button.svelte'
	import PageTitle from '../../../lib/components/basics/PageTitle.svelte'
	import Skeleton from '../../../lib/components/basics/Skeleton.svelte'
	import CopyText from '../../../lib/components/basics/CopyText.svelte'
	import BasicModal from '../../../lib/components/basics/BasicModal.svelte'

	import { trpc } from '../../../lib/trpcClient'

	let products: any[] | null = null

	let showCreate = false

	let loadingCreate = false

	let form = {
		name: '',
		resourceId: '',

		licenseScope: null,
		ipLimit: null,
		expirationDays: null,

		validationPoints: null,
		validationLimit: null,

		replenishAmount: null,
		replenishInterval: null,
	}

	onMount(load)

	function load() {
		trpc.builtByBit.list.query()
				.then((res) => {
					products = res
				})
	}

	function createProduct() {
		loadingCreate = true

		trpc.builtByBit.create
				.mutate(form)
				.then(() => {
					showCreate = false

					form = {
						name: '',
						resourceId: '',
						licenseScope: null,
						ipLimit: null,
						expirationDays: null,
						validationPoints: null,
						validationLimit: null,
						replenishAmount: null,
						replenishInterval: null,
					}

					load()
				})
				.finally(() => {
					loadingCreate = false
				})
	}
</script>


{#if showCreate}
	<BasicModal
			title="Add BuiltByBit product"
			on:exit={() => showCreate = false}
	>

		<div class="flex flex-col gap-4">

			<input
					class="w-full mt-1 text-sm tracking-widest border-b-2 focus:outline-none border-b-gray-400 focus:border-b-blue-400 plain"
					bind:value={form.name}
					placeholder="Product name"
			/>

			<input
					class="w-full mt-1 text-sm tracking-widest border-b-2 focus:outline-none border-b-gray-400 focus:border-b-blue-400 plain"
					bind:value={form.resourceId}
					placeholder="BuiltByBit product ID"
			/>

			<input
					class="w-full mt-1 text-sm tracking-widest border-b-2 focus:outline-none border-b-gray-400 focus:border-b-blue-400 plain"
					bind:value={form.licenseScope}
					placeholder="License scope"
			/>

			<input
					type="number"
					bind:value={form.ipLimit}
					placeholder="IP limit"

			/>

			<input
					type="number"
					bind:value={form.expirationDays}
					placeholder="Expiration days"
			/>


			<Button
					on:click={createProduct}
					loading={loadingCreate}
			>
				Create
			</Button>

		</div>

	</BasicModal>
{/if}



<PageTitle title="BuiltByBit">
	<Button gray on:click={() => showCreate = true}>
		<span class="material-icons">
			add
		</span>

		Add product
	</Button>
</PageTitle>



<div class="flex flex-col gap-6 max-w-2xl">


	<p>
		Configure BuiltByBit products to automatically create licenses
		after a successful purchase.
	</p>


	{#if !products}

		<Skeleton class="h-32"/>

	{:else if products.length === 0}

		<div class="border p-4 text-sm text-gray-600">
			No BuiltByBit products configured.
		</div>


	{:else}

		{#each products as product}

			<div class="border rounded-md">

				<div class="border-b px-5 py-4">

					<h2 class="font-semibold">
						{product.name}
					</h2>

					<p class="text-sm text-gray-600">
						Product ID: {product.resourceId}
					</p>

				</div>


				<div class="p-5 flex flex-col gap-4">


					<div>
						<p class="text-sm text-gray-600">
							Webhook secret
						</p>

						<div
								class="flex justify-between bg-gray-100 rounded px-3 py-2 font-mono text-sm"
						>
			<span>
				{product.secret}
			</span>

							<CopyText text={product.secret}/>
						</div>
					</div>



					<div class="grid grid-cols-2 gap-3 text-sm">

						<div>
							<b>Scope:</b>
							{product.licenseScope ?? 'None'}
						</div>

						<div>
							<b>IP limit:</b>
							{product.ipLimit ?? 'Unlimited'}
						</div>

						<div>
							<b>Expiration:</b>
							{product.expirationDays
									? `${product.expirationDays} days`
									: 'Never'}
						</div>

					</div>


					<Button gray>
						Reset secret
					</Button>


				</div>

			</div>


		{/each}

	{/if}

</div>